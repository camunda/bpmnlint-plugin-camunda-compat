const { is } = require('bpmnlint-utils');

const { findExtensionElement } = require('./element');

function getCase(process) {
  return findExtensionElement(process, 'zeebe:Case');
}

function getStage(node) {
  return findExtensionElement(node, 'zeebe:Stage');
}

function isAlternativeStage(node) {
  const stage = is(node, 'bpmn:SubProcess') && getStage(node);

  return !!stage && stage.get('alternative') === true;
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

function findCaseProcess(node) {
  let current = node;

  while (current) {
    if (isCaseProcess(current)) {
      return current;
    }

    current = current.$parent;
  }
}

function getFlowElements(process, type) {
  return process.get('flowElements').filter(element => is(element, type));
}

/**
 * Build a map of flow node -> flow nodes reachable through one sequence flow.
 */
function getTargets(process) {
  const targets = new Map();

  getFlowElements(process, 'bpmn:SequenceFlow').forEach(flow => {
    const { sourceRef, targetRef } = flow;

    if (!sourceRef || !targetRef) {
      return;
    }

    if (!targets.has(sourceRef)) {
      targets.set(sourceRef, []);
    }

    targets.get(sourceRef).push(targetRef);
  });

  return targets;
}

function getLinkName(node) {
  const eventDefinition = (node.get('eventDefinitions') || []).find(definition => {
    return is(definition, 'bpmn:LinkEventDefinition');
  });

  return eventDefinition && eventDefinition.get('name');
}

/**
 * Nodes a token continues at once the node completes: sequence flow targets or,
 * for link throw events, the matching link catch events.
 */
function getContinuation(process, targets, node) {
  const next = [ ...(targets.get(node) || []) ];

  if (is(node, 'bpmn:IntermediateThrowEvent')) {
    const name = getLinkName(node);

    if (name) {
      getFlowElements(process, 'bpmn:IntermediateCatchEvent')
        .filter(event => getLinkName(event) === name)
        .forEach(event => next.push(event));
    }
  }

  return next;
}

function getBoundaryTargets(process, targets, node) {
  return getFlowElements(process, 'bpmn:BoundaryEvent')
    .filter(event => event.attachedToRef === node)
    .flatMap(event => targets.get(event) || []);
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
  findCaseProcess,
  getBoundaryTargets,
  getCase,
  getContinuation,
  getFlowElements,
  getStage,
  getTargets,
  isAlternativeStage,
  isCaseProcess,
  isStage,
  isTopLevelStage
};
