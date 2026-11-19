const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/no-stage');

const {
  createModdle,
  createProcess
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const valid = [
  {
    name: 'sub-process',
    config: { version: '8.10' },
    moddleElement: createModdle(createProcess(`
      <bpmn:subProcess id="SubProcess_1" />
    `))
  }
];

const invalid = [
  {
    name: 'sub-process (stage)',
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
  },
  {
    name: 'ad-hoc sub-process (stage)',
    config: { version: '8.10' },
    moddleElement: createModdle(createProcess(`
      <bpmn:adHocSubProcess id="AdHocSubProcess_1">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
      </bpmn:adHocSubProcess>
    `)),
    report: {
      id: 'AdHocSubProcess_1',
      message: 'Extension element of type <zeebe:Stage> only allowed by Camunda 8.11',
      path: [
        'extensionElements',
        'values',
        0
      ],
      data: {
        type: ERROR_TYPES.EXTENSION_ELEMENT_NOT_ALLOWED,
        node: 'AdHocSubProcess_1',
        parentNode: null,
        extensionElement: 'zeebe:Stage',
        allowedVersion: '8.11'
      }
    }
  }
];

RuleTester.verify('no-stage', rule, {
  valid,
  invalid
});
