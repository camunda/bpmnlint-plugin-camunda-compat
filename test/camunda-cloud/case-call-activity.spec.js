const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/case-call-activity');

const {
  createProcess,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const config = { version: '8.11' };

const CASE = '<bpmn:extensionElements><zeebe:case title="caseTitle" /></bpmn:extensionElements>';

const valid = [
  {
    name: 'call activity (not a case)',
    config,
    moddleElement: createModdle(createProcess('<bpmn:callActivity id="CallActivity_1" />'))
  },
  {
    name: 'case without call activity',
    config,
    moddleElement: createModdle(createProcess(`${ CASE }<bpmn:task id="Task_1" />`))
  }
];

const report = {
  id: 'CallActivity_1',
  message: 'Element of type <bpmn:CallActivity> not allowed in a case',
  data: {
    type: ERROR_TYPES.CASE_CALL_ACTIVITY_NOT_ALLOWED,
    node: 'CallActivity_1',
    parentNode: null
  }
};

const invalid = [
  {
    name: 'call activity',
    config,
    moddleElement: createModdle(createProcess(`${ CASE }<bpmn:callActivity id="CallActivity_1" />`)),
    report
  },
  {
    name: 'call activity (in sub-process)',
    config,
    moddleElement: createModdle(createProcess(`${ CASE }
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:callActivity id="CallActivity_1" />
      </bpmn:subProcess>
    `)),
    report
  }
];

RuleTester.verify('case-call-activity', rule, {
  valid,
  invalid
});
