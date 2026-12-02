const { is } = require('bpmnlint-utils');

const { getPath, pathConcat } = require('@bpmn-io/moddle-utils');

const { FeelAnalyzer } = require('@bpmn-io/feel-analyzer');

const { camundaReservedNameBuiltins } = require('@camunda/feel-builtins');

const { reportErrors } = require('../utils/reporter');

const { ERROR_TYPES } = require('../utils/error-types');

const { skipInNonExecutableProcess } = require('../utils/rule');
const { annotateRule } = require('../helper');

const { findParentNode } = require('../utils/element');

const { LruCache } = require('../utils/lru-cache');

const { FEEL_CACHE_SIZE, isFeelProperty } = require('./utils/feel');

const feelAnalyzer = new FeelAnalyzer({
  parserDialect: 'camunda',
  reservedNameBuiltins: camundaReservedNameBuiltins
});

// validity by expression, kept across lint runs
const validityCache = new LruCache(FEEL_CACHE_SIZE);

module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (is(node, 'bpmn:Expression')) {
      return;
    }

    const parentNode = findParentNode(node);

    if (!parentNode) {
      return;
    }

    const errors = [];

    Object.entries(node).forEach(([ propertyName, propertyValue ]) => {
      if (propertyValue && is(propertyValue, 'bpmn:Expression')) {
        propertyValue = propertyValue.get('body');
      }

      if (!isFeelProperty(node, propertyName, propertyValue)) {
        return;
      }

      if (!isValidExpression(propertyValue.substring(1))) {
        const path = getPath(node, parentNode);

        errors.push({
          message: `Property <${ propertyName }> is not a valid FEEL expression`,
          path: pathConcat(path || [], propertyName),
          data: {
            type: ERROR_TYPES.FEEL_EXPRESSION_INVALID,
            node,
            parentNode,
            property: propertyName
          }
        });
      }
    });

    if (errors && errors.length) {
      reportErrors(parentNode, reporter, errors);
    }
  }

  return annotateRule('feel', {
    check
  });
});

/**
 * @param { string } expression
 *
 * @return { boolean }
 */
function isValidExpression(expression) {
  return validityCache.get(expression, () => feelAnalyzer.analyzeExpression(expression).valid);
}
