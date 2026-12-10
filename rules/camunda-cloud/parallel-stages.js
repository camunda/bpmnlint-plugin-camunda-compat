const {
  getBoundaryTargets,
  getContinuation,
  getFlowElements,
  getTargets,
  isCaseProcess,
  isStage
} = require('../utils/case');

const { is } = require('bpmnlint-utils');

const { ERROR_TYPES } = require('../utils/error-types');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

const { annotateRule } = require('../helper');

const FORKING_GATEWAYS = [ 'bpmn:ParallelGateway', 'bpmn:InclusiveGateway' ];

module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!isCaseProcess(node)) {
      return;
    }

    const targets = getTargets(node);

    getFlowElements(node, 'bpmn:FlowNode').forEach(flowNode => {
      if (!isFork(flowNode, targets) || !hasParallelStages(node, targets, flowNode)) {
        return;
      }

      reportErrors(flowNode, reporter, {
        message: 'Case must not have stages that run in parallel',
        data: {
          type: ERROR_TYPES.PARALLEL_STAGES_NOT_ALLOWED,
          node: flowNode,
          parentNode: null
        }
      });
    });
  }

  return annotateRule('parallel-stages', {
    check
  });
});

function isFork(node, targets) {
  const outgoing = (targets.get(node) || []).length;

  if (outgoing < 2) {
    return false;
  }

  if (is(node, 'bpmn:ExclusiveGateway') || is(node, 'bpmn:EventBasedGateway')) {
    return false;
  }

  return FORKING_GATEWAYS.some(type => is(node, type)) || !is(node, 'bpmn:Gateway');
}

/**
 * A fork starts parallel stages if two of its branches enter different stages
 * before reaching anything else they share.
 */
function hasParallelStages(process, targets, fork) {
  const branches = (targets.get(fork) || []).map(start => findFirstStages(process, targets, start));

  const withStages = branches.filter(stages => stages.size);

  return withStages.some((stages, index) => {
    return withStages.slice(index + 1).some(other => {
      return [ ...stages ].some(stage => !other.has(stage)) || [ ...other ].some(stage => !stages.has(stage));
    });
  });
}

function findFirstStages(process, targets, start) {
  const stages = new Set();
  const visited = new Set([ start ]);
  const pending = [ start ];

  while (pending.length) {
    const node = pending.pop();

    if (isStage(node)) {
      stages.add(node);

      continue;
    }

    [
      ...getContinuation(process, targets, node),
      ...getBoundaryTargets(process, targets, node)
    ].forEach(next => {
      if (!visited.has(next)) {
        visited.add(next);
        pending.push(next);
      }
    });
  }

  return stages;
}
