const {
  isTopLevelStage,
  withType
} = require('../utils/case');

const { ERROR_TYPES } = require('../utils/error-types');

const { hasProperties } = require('../utils/element');

const { reportErrors } = require('../utils/reporter');

const { skipInNonExecutableProcess } = require('../utils/rule');

const { annotateRule } = require('../helper');

module.exports = skipInNonExecutableProcess(function() {
  function check(node, reporter) {
    if (!isTopLevelStage(node)) {
      return;
    }

    const errors = withType(hasProperties(node, {
      name: {
        required: true
      }
    }, node), ERROR_TYPES.STAGE_NAME_REQUIRED);

    if (errors.length) {
      reportErrors(node, reporter, errors);
    }
  }

  return annotateRule('stage-name', {
    check
  });
});
