const {
  getBoundaryTargets,
  getContinuation,
  getFlowElements,
  getProcessReportNode,
  getTargets,
  isAlternativeStage,
  isCaseProcess
} = require('../utils/case');

const { ERROR_TYPES } = require('../utils/error-types');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

const { annotateRule } = require('../helper');

module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!isCaseProcess(node)) {
      return;
    }

    const startEvents = getFlowElements(node, 'bpmn:StartEvent');

    const hasAlternativeStage = getFlowElements(node, 'bpmn:SubProcess').some(isAlternativeStage);

    if (!startEvents.length || !hasAlternativeStage) {
      return;
    }

    if (hasPathThroughNonAlternativeStages(node, startEvents)) {
      return;
    }

    const reportNode = getProcessReportNode(node);

    reportErrors(reportNode, reporter, {
      message: 'Case must have at least one path from a start event to an end that passes only through stages that are not alternative',
      data: {
        type: ERROR_TYPES.CASE_PATH_NOT_ALLOWED,
        node,
        parentNode: reportNode === node ? null : reportNode
      }
    });
  }

  return annotateRule('case-path', {
    check
  });
});

/**
 * Mirror of the engine check: walk the top-level flow from the start events and
 * stop at alternative stages. Succeed once a path ends.
 */
function hasPathThroughNonAlternativeStages(process, startEvents) {
  const targets = getTargets(process);

  const visited = new Set(startEvents);
  const pending = [ ...startEvents ];

  while (pending.length) {
    const node = pending.pop();

    if (isAlternativeStage(node)) {
      continue;
    }

    const continuation = getContinuation(process, targets, node);

    if (!continuation.length) {
      return true;
    }

    [
      ...continuation,
      ...getBoundaryTargets(process, targets, node)
    ].forEach(next => {
      if (!visited.has(next)) {
        visited.add(next);
        pending.push(next);
      }
    });
  }

  return false;
}
