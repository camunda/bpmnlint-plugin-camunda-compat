const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/case-path');

const {
  createDefinitions,
  createProcess,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const config = { version: '8.11' };

const CASE = '<bpmn:extensionElements><zeebe:case title="caseTitle" /></bpmn:extensionElements>';

function stage(id, alternative = false, extra = '') {
  return `
    <bpmn:subProcess id="${ id }">
      <bpmn:extensionElements><zeebe:stage alternative="${ alternative }" /></bpmn:extensionElements>
      ${ extra }
    </bpmn:subProcess>
  `;
}

function flow(id, source, target) {
  return `<bpmn:sequenceFlow id="${ id }" sourceRef="${ source }" targetRef="${ target }" />`;
}

function caseProcess(body) {
  return createModdle(createProcess(`
    ${ CASE }
    <bpmn:startEvent id="Start" />
    <bpmn:endEvent id="End" />
    ${ body }
  `));
}

const valid = [
  {
    name: 'no alternative stage',
    config,
    moddleElement: caseProcess(`
      ${ stage('Stage_1') }
      ${ flow('F1', 'Start', 'Stage_1') }
      ${ flow('F2', 'Stage_1', 'End') }
    `)
  },
  {
    name: 'not a case',
    config,
    moddleElement: createModdle(createProcess(`
      <bpmn:startEvent id="Start" />
      ${ stage('Stage_1', true) }
      ${ flow('F1', 'Start', 'Stage_1') }
    `))
  },
  {
    name: 'event sub-process stage',
    config,
    moddleElement: caseProcess(`
      ${ stage('Stage_1') }
      ${ stage('Alternative_1', true, '<bpmn:startEvent id="EventStart" />').replace('<bpmn:subProcess', '<bpmn:subProcess triggeredByEvent="true"') }
      ${ flow('F1', 'Start', 'Stage_1') }
      ${ flow('F2', 'Stage_1', 'End') }
    `)
  },
  {
    name: 'fork with one non-alternative branch',
    config,
    moddleElement: caseProcess(`
      <bpmn:exclusiveGateway id="Gateway_1" />
      ${ stage('Stage_1') }
      ${ stage('Alternative_1', true) }
      ${ flow('F1', 'Start', 'Gateway_1') }
      ${ flow('F2', 'Gateway_1', 'Stage_1') }
      ${ flow('F3', 'Gateway_1', 'Alternative_1') }
      ${ flow('F4', 'Stage_1', 'End') }
    `)
  },
  {
    name: 'path around alternative stage (boundary event on task)',
    config,
    moddleElement: caseProcess(`
      ${ stage('Alternative_1', true) }
      <bpmn:task id="Task_1" />
      <bpmn:boundaryEvent id="Boundary_1" attachedToRef="Task_1" />
      ${ flow('F1', 'Start', 'Task_1') }
      ${ flow('F2', 'Task_1', 'Alternative_1') }
      ${ flow('F3', 'Boundary_1', 'End') }
    `)
  },
  {
    name: 'loop',
    config,
    moddleElement: caseProcess(`
      <bpmn:exclusiveGateway id="Gateway_1" />
      ${ stage('Stage_1') }
      ${ flow('F1', 'Start', 'Gateway_1') }
      ${ flow('F2', 'Gateway_1', 'Stage_1') }
      ${ flow('F3', 'Stage_1', 'Gateway_1') }
      ${ flow('F4', 'Gateway_1', 'End') }
    `)
  },
  {
    name: 'link events',
    config,
    moddleElement: caseProcess(`
      <bpmn:intermediateThrowEvent id="Throw_1"><bpmn:linkEventDefinition name="link" /></bpmn:intermediateThrowEvent>
      <bpmn:intermediateCatchEvent id="Catch_1"><bpmn:linkEventDefinition name="link" /></bpmn:intermediateCatchEvent>
      ${ stage('Alternative_1', true) }
      <bpmn:exclusiveGateway id="Gateway_1" />
      ${ flow('F1', 'Start', 'Gateway_1') }
      ${ flow('F2', 'Gateway_1', 'Alternative_1') }
      ${ flow('F3', 'Gateway_1', 'Throw_1') }
      ${ flow('F4', 'Catch_1', 'End') }
    `)
  }
];

const invalid = [
  {
    name: 'every path through alternative stage',
    config,
    moddleElement: caseProcess(`
      ${ stage('Alternative_1', true) }
      ${ flow('F1', 'Start', 'Alternative_1') }
      ${ flow('F2', 'Alternative_1', 'End') }
    `),
    report: {
      id: 'Process_1',
      message: 'Case must have at least one path from a start event to an end that passes only through stages that are not alternative',
      data: {
        type: ERROR_TYPES.CASE_PATH_NOT_ALLOWED,
        node: 'Process_1',
        parentNode: null
      }
    }
  },
  {
    name: 'every branch through alternative stage',
    config,
    moddleElement: caseProcess(`
      <bpmn:parallelGateway id="Gateway_1" />
      ${ stage('Alternative_1', true) }
      ${ stage('Alternative_2', true) }
      ${ flow('F1', 'Start', 'Gateway_1') }
      ${ flow('F2', 'Gateway_1', 'Alternative_1') }
      ${ flow('F3', 'Gateway_1', 'Alternative_2') }
    `),
    report: {
      id: 'Process_1',
      message: 'Case must have at least one path from a start event to an end that passes only through stages that are not alternative',
      data: {
        type: ERROR_TYPES.CASE_PATH_NOT_ALLOWED,
        node: 'Process_1',
        parentNode: null
      }
    }
  },
  {
    name: 'every path through alternative stage (participant)',
    config,
    moddleElement: createModdle(createDefinitions(`
      <bpmn:collaboration id="Collaboration_1">
        <bpmn:participant id="Participant_1" processRef="Process_1" />
      </bpmn:collaboration>
      <bpmn:process id="Process_1" isExecutable="true">
        ${ CASE }
        <bpmn:startEvent id="Start" />
        ${ stage('Alternative_1', true) }
        ${ flow('F1', 'Start', 'Alternative_1') }
      </bpmn:process>
    `)),
    report: {
      id: 'Participant_1',
      message: 'Case must have at least one path from a start event to an end that passes only through stages that are not alternative',
      data: {
        type: ERROR_TYPES.CASE_PATH_NOT_ALLOWED,
        node: 'Process_1',
        parentNode: 'Participant_1'
      }
    }
  }
];

RuleTester.verify('case-path', rule, {
  valid,
  invalid
});
