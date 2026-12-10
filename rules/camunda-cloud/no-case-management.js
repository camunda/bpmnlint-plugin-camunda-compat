const { is } = require('bpmnlint-utils');

const { hasNoExtensionElement } = require('../utils/element');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

const ALLOWED_VERSION = '8.11';

module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!is(node, 'bpmn:BaseElement')) {
      return;
    }

    const errors = [
      ...hasNoExtensionElement(node, 'zeebe:Case', node, ALLOWED_VERSION),
      ...hasNoExtensionElement(node, 'zeebe:Stage', node, ALLOWED_VERSION)
    ];

    if (errors.length) {
      reportErrors(node, reporter, errors);
    }
  }

  return {
    check
  };
});
