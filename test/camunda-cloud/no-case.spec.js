const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/no-case');

const {
  createDefinitions,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const valid = [
  {
    name: 'process',
    config: { version: '8.10' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1" isExecutable="true" />
    `))
  },
  {
    name: 'process (case) (non-executable process)',
    config: { version: '8.10' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1">
        <bpmn:extensionElements>
          <zeebe:case title="loanTitle" caseForm="loan-case-details" />
        </bpmn:extensionElements>
      </bpmn:process>
    `))
  }
];

const invalid = [
  {
    name: 'process (case)',
    config: { version: '8.10' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1" isExecutable="true">
        <bpmn:extensionElements>
          <zeebe:case title="loanTitle" caseForm="loan-case-details" />
        </bpmn:extensionElements>
      </bpmn:process>
    `)),
    report: {
      id: 'Process_1',
      message: 'Extension element of type <zeebe:Case> only allowed by Camunda 8.11',
      path: [
        'extensionElements',
        'values',
        0
      ],
      data: {
        type: ERROR_TYPES.EXTENSION_ELEMENT_NOT_ALLOWED,
        node: 'Process_1',
        parentNode: null,
        extensionElement: 'zeebe:Case',
        allowedVersion: '8.11'
      }
    }
  }
];

RuleTester.verify('no-case', rule, {
  valid,
  invalid
});
