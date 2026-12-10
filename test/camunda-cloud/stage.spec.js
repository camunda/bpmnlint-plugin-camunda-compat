const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/stage');

const {
  createProcess,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const config = { version: '8.11' };

const CASE = '<bpmn:extensionElements><zeebe:case title="caseTitle" /></bpmn:extensionElements>';

const STAGE = '<bpmn:extensionElements><zeebe:stage /></bpmn:extensionElements>';

const ALTERNATIVE_STAGE = '<bpmn:extensionElements><zeebe:stage alternative="true" /></bpmn:extensionElements>';

function caseProcess(body, caseMarker = CASE) {
  return createModdle(createProcess(`${ caseMarker }${ body }`));
}

function notAllowed(id, reason, message) {
  return {
    id,
    message,
    path: [
      'extensionElements',
      'values',
      0
    ],
    data: {
      type: ERROR_TYPES.STAGE_MARKER_NOT_ALLOWED,
      node: id,
      parentNode: null,
      extensionElement: 'zeebe:Stage',
      reason
    }
  };
}

const valid = [
  {
    name: 'sub-process without stage',
    config,
    moddleElement: caseProcess('<bpmn:subProcess id="SubProcess_1" />')
  },
  {
    name: 'stage',
    config,
    moddleElement: caseProcess(`<bpmn:subProcess id="Stage_1">${ STAGE }</bpmn:subProcess>`)
  },
  {
    name: 'stage (ad-hoc sub-process)',
    config,
    moddleElement: caseProcess(`<bpmn:adHocSubProcess id="Stage_1">${ STAGE }</bpmn:adHocSubProcess>`)
  },
  {
    name: 'alternative stage (interrupting event sub-process)',
    config,
    moddleElement: caseProcess(`
      <bpmn:subProcess id="Stage_1" triggeredByEvent="true">
        ${ ALTERNATIVE_STAGE }
        <bpmn:startEvent id="StartEvent_1" />
      </bpmn:subProcess>
    `)
  }
];

const invalid = [
  {
    name: 'stage (on task)',
    config,
    moddleElement: caseProcess(`<bpmn:task id="Task_1">${ STAGE }</bpmn:task>`),
    report: notAllowed('Task_1', 'element', 'Extension element of type <zeebe:Stage> only allowed on <bpmn:SubProcess>, found on <bpmn:Task>')
  },
  {
    name: 'stage (nested)',
    config,
    moddleElement: caseProcess(`
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:subProcess id="Stage_1">${ STAGE }</bpmn:subProcess>
      </bpmn:subProcess>
    `),
    report: notAllowed('Stage_1', 'nested', 'Extension element of type <zeebe:Stage> only allowed on a top-level sub-process, found on a sub-process nested in <bpmn:SubProcess>')
  },
  {
    name: 'stage (process is not a case)',
    config,
    moddleElement: caseProcess(`<bpmn:subProcess id="Stage_1">${ STAGE }</bpmn:subProcess>`, ''),
    report: notAllowed('Stage_1', 'case', 'Extension element of type <zeebe:Stage> only allowed in a process marked as a case with <zeebe:Case>')
  },
  {
    name: 'stage (event sub-process, not alternative)',
    config,
    moddleElement: caseProcess(`
      <bpmn:subProcess id="Stage_1" triggeredByEvent="true">
        ${ STAGE }
        <bpmn:startEvent id="StartEvent_1" />
      </bpmn:subProcess>
    `),
    report: {
      id: 'Stage_1',
      message: 'Property <alternative> must have value of <true>',
      path: [
        'extensionElements',
        'values',
        0,
        'alternative'
      ],
      data: {
        type: ERROR_TYPES.STAGE_ALTERNATIVE_REQUIRED,
        node: 'zeebe:Stage',
        parentNode: 'Stage_1',
        property: 'alternative',
        requiredValue: true
      }
    }
  },
  {
    name: 'stage (non-interrupting event sub-process)',
    config,
    moddleElement: caseProcess(`
      <bpmn:subProcess id="Stage_1" triggeredByEvent="true">
        ${ ALTERNATIVE_STAGE }
        <bpmn:startEvent id="StartEvent_1" isInterrupting="false" />
      </bpmn:subProcess>
    `),
    report: {
      id: 'Stage_1',
      message: 'Property <isInterrupting> must have value of <true>',
      path: [
        'flowElements',
        0,
        'isInterrupting'
      ],
      data: {
        type: ERROR_TYPES.STAGE_INTERRUPTING_REQUIRED,
        node: 'StartEvent_1',
        parentNode: 'Stage_1',
        property: 'isInterrupting',
        requiredValue: true
      }
    }
  },
  {
    name: 'stage (multi-instance)',
    config,
    moddleElement: caseProcess(`
      <bpmn:subProcess id="Stage_1">
        ${ STAGE }
        <bpmn:multiInstanceLoopCharacteristics />
      </bpmn:subProcess>
    `),
    report: {
      id: 'Stage_1',
      message: 'Property <loopCharacteristics> not allowed',
      path: [
        'loopCharacteristics'
      ],
      data: {
        type: ERROR_TYPES.STAGE_MULTI_INSTANCE_NOT_ALLOWED,
        node: 'Stage_1',
        parentNode: null,
        property: 'loopCharacteristics'
      }
    }
  }
];

RuleTester.verify('stage', rule, {
  valid,
  invalid
});
