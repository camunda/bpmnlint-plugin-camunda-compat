const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/parallel-stages');

const {
  createProcess,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const config = { version: '8.11' };

const CASE = '<bpmn:extensionElements><zeebe:case title="caseTitle" /></bpmn:extensionElements>';

function stage(id) {
  return `
    <bpmn:subProcess id="${ id }">
      <bpmn:extensionElements><zeebe:stage /></bpmn:extensionElements>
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
    ${ body }
  `));
}

const valid = [
  {
    name: 'sequential stages',
    config,
    moddleElement: caseProcess(`
      ${ stage('Stage_1') }
      ${ stage('Stage_2') }
      ${ flow('F1', 'Start', 'Stage_1') }
      ${ flow('F2', 'Stage_1', 'Stage_2') }
    `)
  },
  {
    name: 'exclusive gateway',
    config,
    moddleElement: caseProcess(`
      <bpmn:exclusiveGateway id="Gateway_1" />
      ${ stage('Stage_1') }
      ${ stage('Stage_2') }
      ${ flow('F1', 'Start', 'Gateway_1') }
      ${ flow('F2', 'Gateway_1', 'Stage_1') }
      ${ flow('F3', 'Gateway_1', 'Stage_2') }
    `)
  },
  {
    name: 'parallel branches joined before stage',
    config,
    moddleElement: caseProcess(`
      <bpmn:parallelGateway id="Fork" />
      <bpmn:parallelGateway id="Join" />
      <bpmn:task id="Task_1" />
      <bpmn:task id="Task_2" />
      ${ stage('Stage_1') }
      ${ flow('F1', 'Start', 'Fork') }
      ${ flow('F2', 'Fork', 'Task_1') }
      ${ flow('F3', 'Fork', 'Task_2') }
      ${ flow('F4', 'Task_1', 'Join') }
      ${ flow('F5', 'Task_2', 'Join') }
      ${ flow('F6', 'Join', 'Stage_1') }
    `)
  },
  {
    name: 'not a case',
    config,
    moddleElement: createModdle(createProcess(`
      <bpmn:startEvent id="Start" />
      <bpmn:parallelGateway id="Fork" />
      <bpmn:subProcess id="Stage_1" />
      <bpmn:subProcess id="Stage_2" />
      ${ flow('F1', 'Start', 'Fork') }
      ${ flow('F2', 'Fork', 'Stage_1') }
      ${ flow('F3', 'Fork', 'Stage_2') }
    `))
  }
];

const invalid = [
  {
    name: 'parallel gateway',
    config,
    moddleElement: caseProcess(`
      <bpmn:parallelGateway id="Fork" />
      ${ stage('Stage_1') }
      ${ stage('Stage_2') }
      ${ flow('F1', 'Start', 'Fork') }
      ${ flow('F2', 'Fork', 'Stage_1') }
      ${ flow('F3', 'Fork', 'Stage_2') }
    `),
    report: {
      id: 'Fork',
      message: 'Case must not have stages that run in parallel',
      data: {
        type: ERROR_TYPES.PARALLEL_STAGES_NOT_ALLOWED,
        node: 'Fork',
        parentNode: null
      }
    }
  },
  {
    name: 'implicit fork',
    config,
    moddleElement: caseProcess(`
      <bpmn:task id="Task_1" />
      ${ stage('Stage_1') }
      ${ stage('Stage_2') }
      ${ flow('F1', 'Start', 'Task_1') }
      ${ flow('F2', 'Task_1', 'Stage_1') }
      ${ flow('F3', 'Task_1', 'Stage_2') }
    `),
    report: {
      id: 'Task_1',
      message: 'Case must not have stages that run in parallel',
      data: {
        type: ERROR_TYPES.PARALLEL_STAGES_NOT_ALLOWED,
        node: 'Task_1',
        parentNode: null
      }
    }
  }
];

RuleTester.verify('parallel-stages', rule, {
  valid,
  invalid
});
