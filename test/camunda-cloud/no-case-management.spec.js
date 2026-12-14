const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/no-case-management');

const {
  createProcess,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const valid = [
  {
    name: 'process',
    config: { version: '8.10' },
    moddleElement: createModdle(createProcess(`
      <bpmn:subProcess id="SubProcess_1" />
    `))
  },
  {
    name: 'case and stage (non-executable process)',
    config: { version: '8.10' },
    moddleElement: createModdle(`
      <bpmn:definitions
        xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
        xmlns:zeebe="http://camunda.org/schema/zeebe/1.0"
        id="Definitions_1">
        <bpmn:process id="Process_1">
          <bpmn:extensionElements>
            <zeebe:case title="caseTitle" />
          </bpmn:extensionElements>
        </bpmn:process>
      </bpmn:definitions>
    `)
  }
];

const invalid = [
  {
    name: 'case',
    config: { version: '8.10' },
    moddleElement: createModdle(`
      <bpmn:definitions
        xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
        xmlns:zeebe="http://camunda.org/schema/zeebe/1.0"
        id="Definitions_1">
        <bpmn:process id="Process_1" isExecutable="true">
          <bpmn:extensionElements>
            <zeebe:case title="caseTitle" />
          </bpmn:extensionElements>
        </bpmn:process>
      </bpmn:definitions>
    `),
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
  },
  {
    name: 'stage',
    config: { version: '8.10' },
    moddleElement: createModdle(createProcess(`
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
      </bpmn:subProcess>
    `)),
    report: {
      id: 'SubProcess_1',
      message: 'Extension element of type <zeebe:Stage> only allowed by Camunda 8.11',
      path: [
        'extensionElements',
        'values',
        0
      ],
      data: {
        type: ERROR_TYPES.EXTENSION_ELEMENT_NOT_ALLOWED,
        node: 'SubProcess_1',
        parentNode: null,
        extensionElement: 'zeebe:Stage',
        allowedVersion: '8.11'
      }
    }
  }
];

RuleTester.verify('no-case-management', rule, {
  valid,
  invalid
});
