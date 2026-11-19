const { is } = require('bpmnlint-utils');

const { getPath } = require('@bpmn-io/moddle-utils');

const {
  ERROR_TYPES,
  findExtensionElement
} = require('../utils/element');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

/**
 * Rule that warns about a stage marker that a case ignores: on a nested
 * sub-process, on a non-interrupting event sub-process, or in a process
 * without a case marker.
 */
module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!is(node, 'bpmn:SubProcess')) {
      return;
    }

    const stage = findExtensionElement(node, 'zeebe:Stage');

    if (!stage) {
      return;
    }

    const error = getStageError(node, stage);

    if (error) {
      reportErrors(node, reporter, error);
    }
  }

  return {
    check
  };
});

function getStageError(node, stage) {
  const parent = node.$parent;

  if (!is(parent, 'bpmn:Process')) {
    return createError(node, stage, ERROR_TYPES.CASE_STAGE_NESTED,
      'Extension element of type <zeebe:Stage> only allowed on a sub-process of a process');
  }

  if (isNonInterruptingEventSubProcess(node)) {
    return createError(node, stage, ERROR_TYPES.CASE_STAGE_NON_INTERRUPTING,
      'Extension element of type <zeebe:Stage> not allowed on a non-interrupting event sub-process');
  }

  if (!findExtensionElement(parent, 'zeebe:Case')) {
    return createError(node, stage, ERROR_TYPES.CASE_STAGE_OUTSIDE_CASE,
      'Extension element of type <zeebe:Stage> only allowed in a process with extension element of type <zeebe:Case>');
  }

  return null;
}

function createError(node, stage, type, message) {
  return {
    message,
    path: getPath(stage, node),
    data: {
      type,
      node,
      parentNode: null,
      extensionElement: stage
    }
  };
}

function isNonInterruptingEventSubProcess(node) {
  return node.get('triggeredByEvent') && node.get('flowElements').some(
    flowElement => is(flowElement, 'bpmn:StartEvent') && flowElement.get('isInterrupting') === false
  );
}
