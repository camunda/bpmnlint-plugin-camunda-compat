const chai = require('chai');

const { expect } = chai;

const sinon = require('sinon');

const { default: sinonChai } = require('sinon-chai');

chai.use(sinonChai);

const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const { FeelAnalyzer } = require('@bpmn-io/feel-analyzer');

const rule = require('../../rules/camunda-cloud/feel-compatibility');

const {
  createDefinitions,
  createModdle,
  createProcess,
  lintWithNewLinter
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const valid = [
  {
    name: 'from json (no version configured)',
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input source="=from json(input)" target="InputVariable_1" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'from json on expression (available engine version)',
    config: { version: '8.9' },
    moddleElement: createModdle(createProcess(`
      <bpmn:exclusiveGateway id="Gateway_1">
        <bpmn:outgoing>Flow_1</bpmn:outgoing>
      </bpmn:exclusiveGateway>
      <bpmn:task id="Task_1">
        <bpmn:incoming>Flow_1</bpmn:incoming>
      </bpmn:task>
      <bpmn:sequenceFlow id="Flow_1" sourceRef="Gateway_1" targetRef="Task_1">
        <bpmn:conditionExpression xsi:type="bpmn:tFormalExpression">=from json("true")</bpmn:conditionExpression>
      </bpmn:sequenceFlow>
    `))
  },
  {
    name: 'from json (available engine version)',
    config: { version: '8.9' },
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input source="=from json(input)" target="InputVariable_1" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'from json (invalid FEEL syntax)',
    config: { version: '8.6' },
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input source="=from json(" target="InputVariable_1" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'from json (non-executable process)',
    config: { version: '8.6' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1">
        <bpmn:serviceTask id="Task_1">
          <bpmn:extensionElements>
            <zeebe:ioMapping>
              <zeebe:input source="=from json(input)" target="InputVariable_1" />
            </zeebe:ioMapping>
          </bpmn:extensionElements>
        </bpmn:serviceTask>
      </bpmn:process>
    `))
  }
];

const invalid = [
  {
    name: 'from json (engine version too old)',
    config: { version: '8.6' },
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input source="=from json(input)" target="InputVariable_1" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `)),
    report: {
      id: 'Task_1',
      message: 'FEEL function <from json> requires Camunda >=8.9',
      path: [
        'extensionElements',
        'values',
        0,
        'inputParameters',
        0,
        'source'
      ],
      data: {
        type: ERROR_TYPES.FEEL_EXPRESSION_UNSUPPORTED_FUNCTION,
        node: 'zeebe:Input',
        parentNode: 'Task_1',
        property: 'source'
      }
    }
  },
  {
    name: 'from json on expression (engine version too old)',
    config: { version: '8.6' },
    moddleElement: createModdle(createProcess(`
      <bpmn:exclusiveGateway id="Gateway_1">
        <bpmn:outgoing>Flow_1</bpmn:outgoing>
      </bpmn:exclusiveGateway>
      <bpmn:task id="Task_1">
        <bpmn:incoming>Flow_1</bpmn:incoming>
      </bpmn:task>
      <bpmn:sequenceFlow id="Flow_1" sourceRef="Gateway_1" targetRef="Task_1">
        <bpmn:conditionExpression xsi:type="bpmn:tFormalExpression">=from json("true")</bpmn:conditionExpression>
      </bpmn:sequenceFlow>
    `)),
    report: {
      id: 'Flow_1',
      message: 'FEEL function <from json> requires Camunda >=8.9',
      path: [
        'conditionExpression'
      ],
      data: {
        type: ERROR_TYPES.FEEL_EXPRESSION_UNSUPPORTED_FUNCTION,
        node: 'Flow_1',
        parentNode: 'Flow_1',
        property: 'conditionExpression'
      }
    }
  },
];

RuleTester.verify('feel-compatibility', rule, {
  valid,
  invalid
});


describe('rules/feel-compatibility - cache', function() {

  let analyzeSpy;

  beforeEach(function() {
    analyzeSpy = sinon.spy(FeelAnalyzer.prototype, 'analyzeExpression');
  });

  afterEach(function() {
    sinon.restore();
  });


  it('should analyze expression once across lint runs and versions', async function() {

    // given
    const { root } = await createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input source="=from json(feelCompatibilityCacheSpec)" target="a" />
            <zeebe:input source="=partition(feelCompatibilityCacheSpec, 2)" target="b" />
            <zeebe:input source="=feelCompatibilityCacheSpec +" target="c" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `));

    // when
    const firstReports = await lintWithNewLinter(rule, root, { version: '8.8' });
    const secondReports = await lintWithNewLinter(rule, root, { version: '8.8' });
    const otherVersionReports = await lintWithNewLinter(rule, root, { version: '8.6' });

    // then
    expect(analyzeSpy).to.have.been.calledThrice;
    expect(analyzeSpy).to.have.been.calledWith('from json(feelCompatibilityCacheSpec)');
    expect(analyzeSpy).to.have.been.calledWith('partition(feelCompatibilityCacheSpec, 2)');
    expect(analyzeSpy).to.have.been.calledWith('feelCompatibilityCacheSpec +');

    expect(firstReports.map(report => report.message)).to.eql([
      'FEEL function <from json> requires Camunda >=8.9'
    ]);
    expect(secondReports).to.eql(firstReports);

    expect(otherVersionReports.map(report => report.message)).to.eql([
      'FEEL function <from json> requires Camunda >=8.9',
      'FEEL function <partition> requires Camunda >=8.7'
    ]);
  });

});
