const { is } = require('bpmnlint-utils');

const { findExtensionElement } = require('./element');

function getCase(process) {
  return findExtensionElement(process, 'zeebe:Case');
}

function getStage(node) {
  return findExtensionElement(node, 'zeebe:Stage');
}

function isStage(node) {
  return is(node, 'bpmn:SubProcess') && !!getStage(node);
}

function isTopLevelStage(node) {
  return isStage(node) && is(node.$parent, 'bpmn:Process');
}

function isCaseProcess(node) {
  return is(node, 'bpmn:Process') && !!getCase(node);
}

/**
 * Node to report process level findings on: the participant displaying the process, else the process.
 */
function getProcessReportNode(process) {
  const definitions = process.$parent;

  const participant = definitions && (definitions.get('rootElements') || [])
    .filter(element => is(element, 'bpmn:Collaboration'))
    .flatMap(collaboration => collaboration.get('participants') || [])
    .find(participant => participant.get('processRef') === process);

  return participant || process;
}

function withType(errors, type, data = {}) {
  return errors.map(error => ({
    ...error,
    data: {
      ...error.data,
      ...data,
      type
    }
  }));
}

module.exports = {
  withType,
  getProcessReportNode,
  getCase,
  getStage,
  isCaseProcess,
  isStage,
  isTopLevelStage
};
