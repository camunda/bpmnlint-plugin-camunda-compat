const chai = require('chai');

const { expect } = chai;

const sinon = require('sinon');

const { default: sinonChai } = require('sinon-chai');

chai.use(sinonChai);

const { parser } = require('@bpmn-io/lezer-feel');

const { FeelAnalyzer } = require('@bpmn-io/feel-analyzer');

const { camundaReservedNameBuiltins } = require('@camunda/feel-builtins');

const {
  findFunctionInvocations,
  isValidExpression
} = require('../../../rules/camunda-cloud/utils/feel');


describe('camunda-cloud/utils/feel', function() {

  describe('#isValidExpression', function() {

    const feelAnalyzer = new FeelAnalyzer({
      parserDialect: 'camunda',
      reservedNameBuiltins: camundaReservedNameBuiltins
    });

    [
      [ 'a + 1', true ],
      [ 'a +', false ],
      [ '', false ],

      // reserved-name builtin, contains the keyword `or`
      [ 'get or else(a, b)', true ],

      // builtins and names with spaces
      [ 'date and time("2020-01-01T00:00:00")', true ],
      [ 'years and months duration(a, b)', true ],
      [ 'string join(a, ", ")', true ],
      [ 'my var + 1', true ],
      [ '`a b` + 1', true ],
      [ '{ "a b": 1 }.`a b`', true ],

      // keywords
      [ 'if a then b', false ],
      [ 'if a then b else c', true ],
      [ 'for x in y', false ],
      [ 'for x in y return x', true ],
      [ 'a.then', false ],
      [ 'then', false ],
      [ 'null', true ],
      [ 'a instance of number', true ],
      [ 'function(a) a + 1', true ],

      // unicode
      [ 'größe + 1', true ],
      [ '名前 * 2', true ],
      [ '😀', true ],
      [ 'a\u200Bb', false ],

      // other syntax
      [ '{a: 1,', false ],
      [ '> 5', true ],
      [ '[1..5]', true ],
      [ '@"2020-01-01"', true ],
      [ 'x /* c */ y', true ],
      [ '/* unclosed', false ]
    ].forEach(([ expression, expected ]) => {

      it(`should return <${ expected }> for ${ JSON.stringify(expression) }`, function() {

        // assume
        expect(feelAnalyzer.analyzeExpression(expression).valid).to.equal(expected);

        // when
        const valid = isValidExpression(expression);

        // then
        expect(valid).to.equal(expected);
      });

    });

  });


  describe('#findFunctionInvocations', function() {

    let parseSpy;

    beforeEach(function() {
      parseSpy = sinon.spy(parser, 'parse');
    });

    afterEach(function() {
      sinon.restore();
    });


    it('should not parse expression without fromAi', function() {

      // when
      const invocations = findFunctionInvocations('if a > 1 then upper case(b) else from json(c)');

      // then
      expect(invocations).to.be.empty;
      expect(parseSpy).not.to.have.been.called;
    });


    [
      [ 'fromAi(toolCall.a)', [ 'fromAi' ] ],
      [ 'fromai(toolCall.a)', [ 'fromai' ] ],
      [ 'fromAI(toolCall.a)', [ 'fromAI' ] ],
      [ 'FROMAI(toolCall.a)', [ 'FROMAI' ] ],
      [ 'fromAi (toolCall.a)', [ 'fromAi' ] ],
      [ 'fromAi(toolCall.a, fromAi(toolCall.b))', [ 'fromAi', 'fromAi' ] ],
      [ '{ fromAi: fromAi(toolCall.a) }', [ 'fromAi' ] ],
      [ 'fromAi', [] ],
      [ 'fromAiValue(toolCall.a)', [] ],
      [ 'x.fromAi(toolCall.a)', [] ],
      [ '"fromAi(toolCall.a)"', [] ],
      [ '// fromAi(toolCall.a)\n1', [] ],

      // documents current behavior: the name node includes the backticks
      [ '`fromAi`(toolCall.a)', [] ]
    ].forEach(([ expression, expectedNames ]) => {

      it(`should find ${ JSON.stringify(expectedNames) } in ${ JSON.stringify(expression) }`, function() {

        // when
        const invocations = findFunctionInvocations(expression);

        // then
        expect(invocations.map(({ name }) => name)).to.eql(expectedNames);
        expect(parseSpy).to.have.been.calledOnce;
      });

    });

  });

});
