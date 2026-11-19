const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/no-call-activity-in-case');

const {
  createDefinitions,
  createModdle,
  createProcess
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const valid = [
  {
    name: 'call activity (no case)',
    config: { version: '8.11' },
    moddleElement: createModdle(createProcess(`
      <bpmn:callActivity id="CallActivity_1" />
    `))
  },
  {
    name: 'call activity (case) (non-executable process)',
    config: { version: '8.11' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1">
        <bpmn:extensionElements>
          <zeebe:case title="loanTitle" />
        </bpmn:extensionElements>
        <bpmn:callActivity id="CallActivity_1" />
      </bpmn:process>
    `))
  }
];

const invalid = [
  {
    name: 'call activity (case)',
    config: { version: '8.11' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1" isExecutable="true">
        <bpmn:extensionElements>
          <zeebe:case title="loanTitle" />
        </bpmn:extensionElements>
        <bpmn:callActivity id="CallActivity_1" />
      </bpmn:process>
    `)),
    report: {
      id: 'CallActivity_1',
      message: 'Element of type <bpmn:CallActivity> not supported in a process with extension element of type <zeebe:Case>',
      path: null,
      data: {
        type: ERROR_TYPES.CASE_CALL_ACTIVITY_NOT_SUPPORTED,
        node: 'CallActivity_1',
        parentNode: null
      }
    }
  },
  {
    name: 'nested call activity (case)',
    config: { version: '8.11' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1" isExecutable="true">
        <bpmn:extensionElements>
          <zeebe:case title="loanTitle" />
        </bpmn:extensionElements>
        <bpmn:subProcess id="SubProcess_1">
          <bpmn:extensionElements>
            <zeebe:stage />
          </bpmn:extensionElements>
          <bpmn:callActivity id="CallActivity_1" />
        </bpmn:subProcess>
      </bpmn:process>
    `)),
    report: {
      id: 'CallActivity_1',
      message: 'Element of type <bpmn:CallActivity> not supported in a process with extension element of type <zeebe:Case>',
      path: null,
      data: {
        type: ERROR_TYPES.CASE_CALL_ACTIVITY_NOT_SUPPORTED,
        node: 'CallActivity_1',
        parentNode: null
      }
    }
  }
];

RuleTester.verify('no-call-activity-in-case', rule, {
  valid,
  invalid
});
