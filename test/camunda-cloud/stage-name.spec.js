const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/stage-name');

const {
  createProcess,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const config = { version: '8.11' };

const CASE = '<bpmn:extensionElements><zeebe:case title="caseTitle" /></bpmn:extensionElements>';

const STAGE = '<bpmn:extensionElements><zeebe:stage /></bpmn:extensionElements>';

const valid = [
  {
    name: 'stage (name)',
    config,
    moddleElement: createModdle(createProcess(`${ CASE }<bpmn:subProcess id="Stage_1" name="Intake">${ STAGE }</bpmn:subProcess>`))
  },
  {
    name: 'sub-process without stage',
    config,
    moddleElement: createModdle(createProcess(`${ CASE }<bpmn:subProcess id="SubProcess_1" />`))
  },
  {
    name: 'nested stage',
    config,
    moddleElement: createModdle(createProcess(`${ CASE }
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:subProcess id="Stage_1">${ STAGE }</bpmn:subProcess>
      </bpmn:subProcess>
    `))
  }
];

const invalid = [
  {
    name: 'stage (no name)',
    config,
    moddleElement: createModdle(createProcess(`${ CASE }<bpmn:subProcess id="Stage_1">${ STAGE }</bpmn:subProcess>`)),
    report: {
      id: 'Stage_1',
      message: 'Element of type <bpmn:SubProcess> must have property <name>',
      path: [
        'name'
      ],
      data: {
        type: ERROR_TYPES.STAGE_NAME_REQUIRED,
        node: 'Stage_1',
        parentNode: null,
        requiredProperty: 'name'
      }
    }
  }
];

RuleTester.verify('stage-name', rule, {
  valid,
  invalid
});
