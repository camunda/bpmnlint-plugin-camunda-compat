const { is } = require('bpmnlint-utils');

const { findCaseProcess } = require('../utils/case');

const { ERROR_TYPES } = require('../utils/error-types');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

const { annotateRule } = require('../helper');

module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!is(node, 'bpmn:CallActivity') || !findCaseProcess(node)) {
      return;
    }

    reportErrors(node, reporter, {
      message: 'Element of type <bpmn:CallActivity> not allowed in a case',
      data: {
        type: ERROR_TYPES.CASE_CALL_ACTIVITY_NOT_ALLOWED,
        node,
        parentNode: null
      }
    });
  }

  return annotateRule('case-call-activity', {
    check
  });
});
