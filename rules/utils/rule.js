const { is } = require('bpmnlint-utils');

const { greaterOrEqual } = require('./version');

function skipInNonExecutableProcess(ruleFactory) {
  return function(config = {}) {
    const rule = ruleFactory(config);

    const { version, platform = 'camunda-cloud' } = config;

    const skipsNonExecutableProcess =
      (platform === 'camunda-cloud' && version && greaterOrEqual(version, '8.2')) ||
      platform === 'camunda-platform';

    function check(node, reporter) {
      if (skipsNonExecutableProcess && isNonExecutableProcess(node)) {
        return false;
      }

      return rule.check(node, reporter);
    }

    return {
      ...rule,
      check
    };
  };
}

module.exports = {
  skipInNonExecutableProcess
};

function isNonExecutableProcess(node) {
  let process;

  if (is(node, 'bpmn:Process')) {
    process = node;
  }

  if (is(node, 'bpmndi:BPMNPlane')
    && is(node.get('bpmnElement'), 'bpmn:Process')) {
    process = node.get('bpmnElement');
  }

  return process && !process.get('isExecutable');
}