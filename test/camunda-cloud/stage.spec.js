const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/stage');

const {
  createDefinitions,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

function createCase(bpmn = '') {
  return createDefinitions(`
    <bpmn:process id="Process_1" isExecutable="true">
      <bpmn:extensionElements>
        <zeebe:case title="loanTitle" caseForm="loan-case-details" />
      </bpmn:extensionElements>
      ${ bpmn }
    </bpmn:process>
  `);
}

const valid = [
  {
    name: 'sub-process (stage)',
    config: { version: '8.11' },
    moddleElement: createModdle(createCase(`
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
      </bpmn:subProcess>
    `))
  },
  {
    name: 'ad-hoc sub-process (stage)',
    config: { version: '8.11' },
    moddleElement: createModdle(createCase(`
      <bpmn:adHocSubProcess id="AdHocSubProcess_1">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
      </bpmn:adHocSubProcess>
    `))
  },
  {
    name: 'interrupting event sub-process (stage)',
    config: { version: '8.11' },
    moddleElement: createModdle(createCase(`
      <bpmn:subProcess id="SubProcess_1" triggeredByEvent="true">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
        <bpmn:startEvent id="StartEvent_1" />
      </bpmn:subProcess>
    `))
  },
  {
    name: 'nested sub-process (no stage)',
    config: { version: '8.11' },
    moddleElement: createModdle(createCase(`
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
        <bpmn:subProcess id="SubProcess_2" />
      </bpmn:subProcess>
    `))
  },
  {
    name: 'sub-process (stage) (non-executable process)',
    config: { version: '8.11' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1">
        <bpmn:subProcess id="SubProcess_1">
          <bpmn:extensionElements>
            <zeebe:stage />
          </bpmn:extensionElements>
        </bpmn:subProcess>
      </bpmn:process>
    `))
  },
  {
    name: 'sub-process (stage) (collaboration)',
    config: { version: '8.11' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:collaboration id="Collaboration_1">
        <bpmn:participant id="Participant_1" processRef="Process_1" />
      </bpmn:collaboration>
      <bpmn:process id="Process_1" isExecutable="true">
        <bpmn:extensionElements>
          <zeebe:case title="loanTitle" />
        </bpmn:extensionElements>
        <bpmn:subProcess id="SubProcess_1">
          <bpmn:extensionElements>
            <zeebe:stage />
          </bpmn:extensionElements>
        </bpmn:subProcess>
      </bpmn:process>
    `))
  }
];

const invalid = [
  {
    name: 'nested sub-process (stage)',
    config: { version: '8.11' },
    moddleElement: createModdle(createCase(`
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
        <bpmn:subProcess id="SubProcess_2">
          <bpmn:extensionElements>
            <zeebe:stage />
          </bpmn:extensionElements>
        </bpmn:subProcess>
      </bpmn:subProcess>
    `)),
    report: {
      id: 'SubProcess_2',
      message: 'Extension element of type <zeebe:Stage> only allowed on a sub-process of a process',
      path: [
        'extensionElements',
        'values',
        0
      ],
      data: {
        type: ERROR_TYPES.CASE_STAGE_NESTED,
        node: 'SubProcess_2',
        parentNode: null,
        extensionElement: 'zeebe:Stage'
      }
    }
  },
  {
    name: 'non-interrupting event sub-process (stage)',
    config: { version: '8.11' },
    moddleElement: createModdle(createCase(`
      <bpmn:subProcess id="SubProcess_1" triggeredByEvent="true">
        <bpmn:extensionElements>
          <zeebe:stage />
        </bpmn:extensionElements>
        <bpmn:startEvent id="StartEvent_1" isInterrupting="false">
          <bpmn:messageEventDefinition id="MessageEventDefinition_1" />
        </bpmn:startEvent>
      </bpmn:subProcess>
    `)),
    report: {
      id: 'SubProcess_1',
      message: 'Extension element of type <zeebe:Stage> not allowed on a non-interrupting event sub-process',
      path: [
        'extensionElements',
        'values',
        0
      ],
      data: {
        type: ERROR_TYPES.CASE_STAGE_NON_INTERRUPTING,
        node: 'SubProcess_1',
        parentNode: null,
        extensionElement: 'zeebe:Stage'
      }
    }
  },
  {
    name: 'sub-process (stage) (no case)',
    config: { version: '8.11' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1" isExecutable="true">
        <bpmn:subProcess id="SubProcess_1">
          <bpmn:extensionElements>
            <zeebe:stage />
          </bpmn:extensionElements>
        </bpmn:subProcess>
      </bpmn:process>
    `)),
    report: {
      id: 'SubProcess_1',
      message: 'Extension element of type <zeebe:Stage> only allowed in a process with extension element of type <zeebe:Case>',
      path: [
        'extensionElements',
        'values',
        0
      ],
      data: {
        type: ERROR_TYPES.CASE_STAGE_OUTSIDE_CASE,
        node: 'SubProcess_1',
        parentNode: null,
        extensionElement: 'zeebe:Stage'
      }
    }
  }
];

RuleTester.verify('stage', rule, {
  valid,
  invalid
});
