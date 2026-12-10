const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const rule = require('../../rules/camunda-cloud/case');

const {
  createDefinitions,
  createProcess,
  createModdle
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const config = { version: '8.11' };

function caseProcess(marker) {
  return createModdle(createProcess(`
    <bpmn:extensionElements>
      ${ marker }
    </bpmn:extensionElements>
  `));
}

const valid = [
  {
    name: 'process',
    config,
    moddleElement: createModdle(createProcess())
  },
  {
    name: 'case',
    config,
    moddleElement: caseProcess('<zeebe:case title="caseTitle" />')
  }
];

const invalid = [
  {
    name: 'case (no title)',
    config,
    moddleElement: caseProcess('<zeebe:case />'),
    report: {
      id: 'Process_1',
      message: 'Element of type <zeebe:Case> must have property <title>',
      path: [
        'extensionElements',
        'values',
        0,
        'title'
      ],
      data: {
        type: ERROR_TYPES.CASE_TITLE_REQUIRED,
        node: 'zeebe:Case',
        parentNode: 'Process_1',
        requiredProperty: 'title'
      }
    }
  },
  {
    name: 'case (blank title)',
    config,
    moddleElement: caseProcess('<zeebe:case title="  " />'),
    report: {
      id: 'Process_1',
      message: 'Element of type <zeebe:Case> must have property <title>',
      path: [
        'extensionElements',
        'values',
        0,
        'title'
      ],
      data: {
        type: ERROR_TYPES.CASE_TITLE_REQUIRED,
        node: 'zeebe:Case',
        parentNode: 'Process_1',
        requiredProperty: 'title'
      }
    }
  },
  {
    name: 'case (title expression)',
    config,
    moddleElement: caseProcess('<zeebe:case title="=caseTitle" />'),
    report: {
      id: 'Process_1',
      message: 'Property value of <=caseTitle> not allowed',
      path: [
        'extensionElements',
        'values',
        0,
        'title'
      ],
      data: {
        type: ERROR_TYPES.CASE_TITLE_EXPRESSION_NOT_ALLOWED,
        node: 'zeebe:Case',
        parentNode: 'Process_1',
        property: 'title'
      }
    }
  },
  {
    name: 'case (no title) (participant)',
    config,
    moddleElement: createModdle(createDefinitions(`
      <bpmn:collaboration id="Collaboration_1">
        <bpmn:participant id="Participant_1" processRef="Process_1" />
      </bpmn:collaboration>
      <bpmn:process id="Process_1" isExecutable="true">
        <bpmn:extensionElements>
          <zeebe:case />
        </bpmn:extensionElements>
      </bpmn:process>
    `)),
    report: {
      id: 'Participant_1',
      message: 'Element of type <zeebe:Case> must have property <title>',
      path: [
        'rootElements',
        1,
        'extensionElements',
        'values',
        0,
        'title'
      ],
      data: {
        type: ERROR_TYPES.CASE_TITLE_REQUIRED,
        node: 'zeebe:Case',
        parentNode: 'Participant_1',
        requiredProperty: 'title'
      }
    }
  },
  {
    name: 'case (on sub-process)',
    config,
    moddleElement: createModdle(createProcess(`
      <bpmn:subProcess id="SubProcess_1">
        <bpmn:extensionElements>
          <zeebe:case title="caseTitle" />
        </bpmn:extensionElements>
      </bpmn:subProcess>
    `)),
    report: {
      id: 'SubProcess_1',
      message: 'Extension element of type <zeebe:Case> only allowed on <bpmn:Process>, found on <bpmn:SubProcess>',
      path: [
        'extensionElements',
        'values',
        0
      ],
      data: {
        type: ERROR_TYPES.CASE_MARKER_NOT_ALLOWED,
        node: 'SubProcess_1',
        parentNode: null,
        extensionElement: 'zeebe:Case'
      }
    }
  }
];

RuleTester.verify('case', rule, {
  valid,
  invalid
});
