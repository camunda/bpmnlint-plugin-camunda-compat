const chai = require('chai');

const { expect } = chai;

const sinon = require('sinon');

const { default: sinonChai } = require('sinon-chai');

chai.use(sinonChai);

const RuleTester = require('bpmnlint/lib/testers/rule-tester');

const { FeelAnalyzer } = require('@bpmn-io/feel-analyzer');

const rule = require('../../rules/camunda-cloud/feel');

const {
  createDefinitions,
  createModdle,
  createProcess,
  lintWithNewLinter
} = require('../helper');

const { ERROR_TYPES } = require('../../rules/utils/element');

const valid = [
  {
    name: 'valid FEEL expression (string property)',
    moddleElement: createModdle(createProcess(`
      <bpmn:extensionElements>
        <zeebe:taskDefinition retries="=5" />
      </bpmn:extensionElements>
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:output source="=source" target="OutputVariable_1" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'valid FEEL expression (bpmn:Expression property)',
    moddleElement: createModdle(createProcess(`
      <bpmn:startEvent id="StartEvent_1">
        <bpmn:timerEventDefinition id="TimerEventDefinition_1">
          <bpmn:timeCycle xsi:type="bpmn:tFormalExpression">=cycle(duration("PT1S"))</bpmn:timeCycle>
        </bpmn:timerEventDefinition>
      </bpmn:startEvent>
    `))
  },
  {
    name: 'static value',
    moddleElement: createModdle(createProcess(`
      <bpmn:extensionElements>
        <zeebe:taskDefinition retries="5" />
      </bpmn:extensionElements>
      <bpmn:serviceTask id="Task_1" />
    `))
  },
  {
    name: 'backticks',
    moddleElement: createModdle(createProcess(`
     <bpmn:serviceTask id="Task_1">
      <bpmn:extensionElements>
        <zeebe:ioMapping>
          <zeebe:input source="=\`backticks\`" target="InputVariable_1" />
        </zeebe:ioMapping>
      </bpmn:extensionElements>
    </bpmn:serviceTask>
    `))
  },
  {
    name: 'multiline',
    moddleElement: createModdle(createProcess(`
     <bpmn:serviceTask id="Task_1">
      <bpmn:extensionElements>
        <zeebe:ioMapping>
          <zeebe:input source="=&#34;multiline&#10;string&#34;" target="InputVariable_1" />
        </zeebe:ioMapping>
      </bpmn:extensionElements>
    </bpmn:serviceTask>
    `))
  },
  {
    name: 'get or else (unparsable feel extensions)',
    moddleElement: createModdle(createProcess(`
     <bpmn:serviceTask id="Task_1">
      <bpmn:extensionElements>
        <zeebe:ioMapping>
          <zeebe:input source="=get or else(default, value)" target="InputVariable_1" />
        </zeebe:ioMapping>
      </bpmn:extensionElements>
    </bpmn:serviceTask>
    `))
  },
  {
    name: 'invalid FEEL expression (string property) (non-executable process)',
    config: { version: '8.2' },
    moddleElement: createModdle(createDefinitions(`
      <bpmn:process id="Process_1">
        <bpmn:serviceTask id="Task_1">
          <bpmn:extensionElements>
            <zeebe:ioMapping>
              <zeebe:output source="==..." target="OutputVariable_1" />
            </zeebe:ioMapping>
          </bpmn:extensionElements>
        </bpmn:serviceTask>
      </bpmn:process>
    `))
  },
  {
    name: 'name with FEEL-like expression (ignored)',
    moddleElement: createModdle(createProcess(`
      <bpmn:task id="Task_1" name="==...foo" />
    `))
  },
  {
    name: 'input target with FEEL-like expression (ignored)',
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input target="=...foo" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'output target with FEEL-like expression (ignored)',
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:output target="=...foo" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'task header key and value with FEEL-like expression (ignored)',
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:taskHeaders>
            <zeebe:header key="==...foo" value="==...foo" />
          </zeebe:taskHeaders>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'zeebe property name and value with FEEL-like expression (ignored)',
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:properties>
            <zeebe:property name="==...foo" value="==...foo" />
          </zeebe:properties>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `))
  },
  {
    name: 'called decision resultVariable with FEEL-like expression (ignored)',
    moddleElement: createModdle(createProcess(`
      <bpmn:businessRuleTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:calledDecision decisionId="myDecision" resultVariable="==...foo" />
        </bpmn:extensionElements>
      </bpmn:businessRuleTask>
    `))
  },
  {
    name: 'script resultVariable with FEEL-like expression (ignored)',
    moddleElement: createModdle(createProcess(`
      <bpmn:scriptTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:script expression="=1+1" resultVariable="==...foo" />
        </bpmn:extensionElements>
      </bpmn:scriptTask>
    `))
  }
];

const invalid = [
  {
    name: 'invalid FEEL expression (string property) (task)',
    moddleElement: createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:output source="==..." target="OutputVariable_1" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `)),
    report: {
      id: 'Task_1',
      message: 'Property <source> is not a valid FEEL expression',
      path: [
        'extensionElements',
        'values',
        0,
        'outputParameters',
        0,
        'source'
      ],
      data: {
        type: ERROR_TYPES.FEEL_EXPRESSION_INVALID,
        node: 'zeebe:Output',
        parentNode: 'Task_1',
        property: 'source'
      }
    }
  },
  {
    name: 'invalid FEEL expression (bpmn:Expression property) (start event)',
    moddleElement: createModdle(createProcess(`
      <bpmn:startEvent id="StartEvent_1">
        <bpmn:timerEventDefinition id="TimerEventDefinition_1">
          <bpmn:timeCycle xsi:type="bpmn:tFormalExpression">=cycle(duration("PT1S")</bpmn:timeCycle>
        </bpmn:timerEventDefinition>
      </bpmn:startEvent>
    `)),
    report: {
      id: 'StartEvent_1',
      message: 'Property <timeCycle> is not a valid FEEL expression',
      path: [
        'eventDefinitions',
        0,
        'timeCycle'
      ],
      data: {
        type: ERROR_TYPES.FEEL_EXPRESSION_INVALID,
        node: 'TimerEventDefinition_1',
        parentNode: 'StartEvent_1',
        property: 'timeCycle'
      }
    }
  },
  {
    name: 'invalid FEEL expression (string property) (process)',
    moddleElement: createModdle(createProcess(`
      <bpmn:extensionElements>
        <zeebe:executionListeners>
          <zeebe:executionListener eventType="start" type="=1 >" />
        </zeebe:executionListeners>
      </bpmn:extensionElements>
    `)),
    report: {
      id: 'Process_1',
      message: 'Property <type> is not a valid FEEL expression',
      path: [
        'extensionElements',
        'values',
        0,
        'listeners',
        0,
        'type'
      ],
      data: {
        type: ERROR_TYPES.FEEL_EXPRESSION_INVALID,
        node: 'zeebe:ExecutionListener',
        parentNode: 'Process_1',
        property: 'type'
      }
    }
  }
];

RuleTester.verify('feel', rule, {
  valid,
  invalid
});


describe('rules/feel - cache', function() {

  let analyzeSpy;

  beforeEach(function() {
    analyzeSpy = sinon.spy(FeelAnalyzer.prototype, 'analyzeExpression');
  });

  afterEach(function() {
    sinon.restore();
  });


  it('should analyze expression once across lint runs', async function() {

    // given
    const { root } = await createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input source="=feelCacheSpec_valid + 1" target="a" />
            <zeebe:input source="=feelCacheSpec_invalid +" target="b" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `));

    // when
    const firstReports = await lintWithNewLinter(rule, root);
    const secondReports = await lintWithNewLinter(rule, root);

    // then
    expect(analyzeSpy).to.have.been.calledTwice;
    expect(analyzeSpy).to.have.been.calledWith('feelCacheSpec_valid + 1');
    expect(analyzeSpy).to.have.been.calledWith('feelCacheSpec_invalid +');

    expect(firstReports).to.have.length(1);
    expect(secondReports).to.eql(firstReports);
  });


  it('should analyze changed expression', async function() {

    // given
    const { root } = await createModdle(createProcess(`
      <bpmn:serviceTask id="Task_1">
        <bpmn:extensionElements>
          <zeebe:ioMapping>
            <zeebe:input source="=feelCacheSpec_before" target="a" />
          </zeebe:ioMapping>
        </bpmn:extensionElements>
      </bpmn:serviceTask>
    `));

    await lintWithNewLinter(rule, root);

    const input = root.get('rootElements')[ 0 ]
      .get('flowElements')[ 0 ]
      .get('extensionElements')
      .get('values')[ 0 ]
      .get('inputParameters')[ 0 ];

    input.set('source', '=feelCacheSpec_after +');

    analyzeSpy.resetHistory();

    // when
    const reports = await lintWithNewLinter(rule, root);

    // then
    expect(analyzeSpy).to.have.been.calledOnceWith('feelCacheSpec_after +');

    expect(reports).to.have.length(1);
  });

});
