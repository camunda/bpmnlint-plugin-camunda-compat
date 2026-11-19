const { is } = require('bpmnlint-utils');

const {
  ERROR_TYPES,
  findExtensionElement,
  findParent
} = require('../utils/element');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

/**
 * Rule that warns about a call activity in a case. A case is one process
 * instance, so a case with a call activity gets only a simplified case view.
 */
module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!is(node, 'bpmn:CallActivity')) {
      return;
    }

    const process = findParent(node, 'bpmn:Process');

    if (!is(process, 'bpmn:Process') || !findExtensionElement(process, 'zeebe:Case')) {
      return;
    }

    reportErrors(node, reporter, {
      message: 'Element of type <bpmn:CallActivity> not supported in a process with extension element of type <zeebe:Case>',
      path: null,
      data: {
        type: ERROR_TYPES.CASE_CALL_ACTIVITY_NOT_SUPPORTED,
        node,
        parentNode: null
      }
    });
  }

  return {
    check
  };
});
