const { is } = require('bpmnlint-utils');

const {
  getStage,
  isCaseProcess,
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
    if (!is(node, 'bpmn:BaseElement') || !findExtensionElement(node, 'zeebe:Stage')) {
      return;
    }

    const errors = getErrors(node);

    if (errors.length) {
      reportErrors(node, reporter, errors);
    }
  }

  return annotateRule('stage', {
    check
  });
});

function getErrors(node) {
  if (!is(node, 'bpmn:SubProcess')) {
    return notAllowed(node, 'element', `only allowed on <bpmn:SubProcess>, found on <${ node.$type }>`);
  }

  if (!is(node.$parent, 'bpmn:Process')) {
    return notAllowed(node, 'nested', `only allowed on a top-level sub-process, found on a sub-process nested in <${ node.$parent.$type }>`);
  }

  if (!isCaseProcess(node.$parent)) {
    return notAllowed(node, 'case', 'only allowed in a process marked as a case with <zeebe:Case>');
  }

  return [
    ...getEventSubProcessErrors(node),
    ...getMultiInstanceErrors(node)
  ];
}

function notAllowed(node, reason, message) {
  return withType(
    hasNoExtensionElement(node, 'zeebe:Stage', node).map(error => ({
      ...error,
      message: `Extension element of type <zeebe:Stage> ${ message }`
    })),
    ERROR_TYPES.STAGE_MARKER_NOT_ALLOWED,
    { reason }
  );
}

function getEventSubProcessErrors(node) {
  if (!node.get('triggeredByEvent')) {
    return [];
  }

  const startEvents = node.get('flowElements').filter(element => is(element, 'bpmn:StartEvent'));

  return [
    ...withType(hasProperties(getStage(node), {
      alternative: {
        value: true
      }
    }, node), ERROR_TYPES.STAGE_ALTERNATIVE_REQUIRED),
    ...startEvents.flatMap(startEvent => withType(hasProperties(startEvent, {
      isInterrupting: {
        value: true
      }
    }, node), ERROR_TYPES.STAGE_INTERRUPTING_REQUIRED))
  ];
}

function getMultiInstanceErrors(node) {
  const loopCharacteristics = node.get('loopCharacteristics');

  if (!loopCharacteristics || !is(loopCharacteristics, 'bpmn:MultiInstanceLoopCharacteristics')) {
    return [];
  }

  return withType(hasProperties(node, {
    loopCharacteristics: {
      allowed: false
    }
  }, node), ERROR_TYPES.STAGE_MULTI_INSTANCE_NOT_ALLOWED);
}
