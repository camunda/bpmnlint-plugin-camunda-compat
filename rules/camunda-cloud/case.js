const { is } = require('bpmnlint-utils');

const {
  getCase,
  getProcessReportNode,
  withType
} = require('../utils/case');

const { ERROR_TYPES } = require('../utils/error-types');

const {
  findExtensionElement,
  hasNoExtensionElement,
  hasProperties
} = require('../utils/element');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

const { annotateRule } = require('../helper');

module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!is(node, 'bpmn:BaseElement') || !findExtensionElement(node, 'zeebe:Case')) {
      return;
    }

    let errors;

    let reportNode = node;

    if (!is(node, 'bpmn:Process')) {
      errors = withType(
        hasNoExtensionElement(node, 'zeebe:Case', node).map(error => ({
          ...error,
          message: `Extension element of type <zeebe:Case> only allowed on <bpmn:Process>, found on <${ node.$type }>`
        })),
        ERROR_TYPES.CASE_MARKER_NOT_ALLOWED
      );
    } else {
      reportNode = getProcessReportNode(node);

      errors = hasProperties(getCase(node), {
        title: {
          required: true,
          allowed: isVariableName
        }
      }, reportNode).map(error => withType([ error ], error.data.type === ERROR_TYPES.PROPERTY_REQUIRED
        ? ERROR_TYPES.CASE_TITLE_REQUIRED
        : ERROR_TYPES.CASE_TITLE_EXPRESSION_NOT_ALLOWED)[ 0 ]);
    }

    if (errors.length) {
      reportErrors(reportNode, reporter, errors);
    }
  }

  return annotateRule('case', {
    check
  });
});

function isVariableName(value) {
  return !value.startsWith('=');
}
