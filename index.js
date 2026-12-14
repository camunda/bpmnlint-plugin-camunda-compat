const { omit } = require('min-dash');

const camundaCloud10Rules = withConfig({
  'implementation': 'error',
  'called-element': 'error',
  'collapsed-subprocess': 'error',
  'duplicate-task-headers': 'error',
  'element-type': 'error',
  'error-reference': 'error',
  'event-based-gateway-target': 'error',
  'executable-process': 'error',
  'loop-characteristics': 'error',
  'message-reference': 'error',
  'io-mapping': 'error',
  'no-binding-type': 'error',
  'no-business-id': 'error',
  'no-candidate-users': 'error',
  'no-cancel-execution-listener': 'error',
  'no-case-management': 'error',
  'no-execution-listener-headers': 'error',
  'no-execution-listeners': 'error',
  'no-expression': 'error',
  'no-job-priority-definition': 'error',
  'no-loop': 'error',
  'no-multiple-none-start-events': 'error',
  'no-priority-definition': 'error',
  'no-propagate-all-parent-variables': 'error',
  'no-task-listeners': 'error',
  'no-task-schedule': 'error',
  'no-template': 'error',
  'no-version-tag': 'error',
  'no-zeebe-properties': 'error',
  'no-zeebe-user-task': 'error',
  'sequence-flow-condition': 'error',
  'start-event-form': 'error',
  'subscription': 'error',
  'timer': 'error',
  'user-task-definition': 'warn',
  'user-task-form': 'error',
  'variable-name': 'error',
  'feel': 'error',
  'feel-compatibility': 'error',
  'bpmnlint/start-event-required': 'error',
}, { version: '1.0' });

const camundaCloud11Rules = withConfig(camundaCloud10Rules, { version: '1.1' });

const camundaCloud12Rules = withConfig(camundaCloud11Rules, { version: '1.2' });

const camundaCloud13Rules = withConfig(camundaCloud12Rules, { version: '1.3' });

const camundaCloud80Rules = withConfig({
  ...omit(camundaCloud13Rules, 'no-template'),
  'connector-properties': 'warn'
}, { version: '8.0' });

const camundaCloud81Rules = withConfig({
  ...omit(camundaCloud80Rules, 'no-zeebe-properties'),
  'inclusive-gateway': 'error'
}, { version: '8.1' });

const camundaCloud82Rules = withConfig({
  ...omit(camundaCloud81Rules, [
    'no-candidate-users',
    'no-propagate-all-parent-variables',
    'no-task-schedule'
  ]),
  'escalation-boundary-event-attached-to-ref': 'error',
  'escalation-reference': 'error',
  'link-event': 'error',
  'no-signal-event-sub-process': 'error',
  'task-schedule': 'error'
}, { version: '8.2' });

const camundaCloud83Rules = withConfig({
  ...omit(camundaCloud82Rules, 'no-signal-event-sub-process'),
  'secrets': 'warn',
  'signal-reference': 'error'
}, { version: '8.3' });

const camundaCloud84Rules = withConfig(
  omit(camundaCloud83Rules, 'collapsed-subprocess'), { version: '8.4' });

const camundaCloud85Rules = withConfig({
  ...omit(camundaCloud83Rules, [
    'collapsed-subprocess',
    'no-zeebe-user-task'
  ]),
  'wait-for-completion': 'error'
}, { version: '8.5' });

const camundaCloud86Rules = withConfig({
  ...omit(camundaCloud85Rules, [
    'inclusive-gateway',
    'no-binding-type',
    'no-execution-listeners',
    'no-priority-definition',
    'no-version-tag'
  ]),
  'duplicate-execution-listeners': 'error',
  'execution-listener': 'error',
  'no-before-all-execution-listener': 'error',
  'priority-definition': 'error',
  'timer-past-date': 'warn',
  'version-tag': 'error',
  'zeebe-user-task': 'warn',
}, { version: '8.6' });

const camundaCloud87Rules = withConfig({
  ...camundaCloud86Rules,
  'ad-hoc-sub-process': 'error',
  'no-interrupting-event-subprocess': 'error'
}, { version: '8.7' });

const camundaCloud88Rules = withConfig({
  ...omit(camundaCloud87Rules, [ 'no-task-listeners' ]),
  'agent-tool-documentation': 'warn',
  'agent-tool-output-key': 'warn',
  'agent-fromai-contract': 'error',
  'task-listener': 'error'
}, { version: '8.8' });

const camundaCloud89Rules = withConfig({
  ...camundaCloud88Rules,
  'start-event-form-embedded': 'warn'
}, { version: '8.9' });

const camundaCloud810Rules = withConfig({
  ...omit(camundaCloud89Rules, [
    'no-business-id',
    'no-execution-listener-headers',
    'no-before-all-execution-listener',
    'no-cancel-execution-listener',
    'no-job-priority-definition'
  ]),
  'before-all-execution-listener': 'error',
  'cancel-execution-listener': 'error',
  'duplicate-execution-listener-headers': 'error',
  'unresolvable-secret-reference': 'error'
}, { version: '8.10' });

const camundaCloud811Rules = withConfig({
  ...omit(camundaCloud810Rules, [ 'no-case-management' ]),
  'case': 'error',
  'case-call-activity': 'warn',
  'case-path': 'error',
  'parallel-stages': 'warn',
  'stage': 'error',
  'stage-name': 'warn'
}, { version: '8.11' });

const camundaPlatform719Rules = withConfig({
  'history-time-to-live': 'info'
}, {
  platform: 'camunda-platform',
  version: '7.19'
});

const camundaPlatform720Rules = withConfig(camundaPlatform719Rules, {
  platform: 'camunda-platform',
  version: '7.20'
});

const camundaPlatform721Rules = withConfig(camundaPlatform720Rules, {
  platform: 'camunda-platform',
  version: '7.21'
});

const camundaPlatform722Rules = withConfig(camundaPlatform721Rules, {
  platform: 'camunda-platform',
  version: '7.22'
});

const camundaPlatform723Rules = withConfig(camundaPlatform721Rules, {
  platform: 'camunda-platform',
  version: '7.23'
});

const camundaPlatform724Rules = withConfig(camundaPlatform723Rules, {
  platform: 'camunda-platform',
  version: '7.24'
});

const bpmnlintRules = [
  'bpmnlint/start-event-required'
];

const rules = {
  'ad-hoc-sub-process': './rules/camunda-cloud/ad-hoc-sub-process',
  'agent-fromai-contract': './rules/camunda-cloud/agent-fromai-contract',
  'agent-tool-documentation': './rules/camunda-cloud/agent-tool-documentation',
  'agent-tool-output-key': './rules/camunda-cloud/agent-tool-output-key',
  'before-all-execution-listener': './rules/camunda-cloud/before-all-execution-listener',
  'element-type': './rules/camunda-cloud/element-type',
  'cancel-execution-listener': './rules/camunda-cloud/cancel-execution-listener',
  'called-element': './rules/camunda-cloud/called-element',
  'case': './rules/camunda-cloud/case',
  'case-call-activity': './rules/camunda-cloud/case-call-activity',
  'case-path': './rules/camunda-cloud/case-path',
  'collapsed-subprocess': './rules/camunda-cloud/collapsed-subprocess',
  'connector-properties': './rules/camunda-cloud/connector-properties',
  'duplicate-execution-listener-headers': './rules/camunda-cloud/duplicate-execution-listener-headers',
  'duplicate-execution-listeners': './rules/camunda-cloud/duplicate-execution-listeners',
  'duplicate-task-headers': './rules/camunda-cloud/duplicate-task-headers',
  'error-reference': './rules/camunda-cloud/error-reference',
  'escalation-boundary-event-attached-to-ref': './rules/camunda-cloud/escalation-boundary-event-attached-to-ref',
  'escalation-reference': './rules/camunda-cloud/escalation-reference',
  'event-based-gateway-target': './rules/camunda-cloud/event-based-gateway-target',
  'executable-process': './rules/camunda-cloud/executable-process',
  'execution-listener': './rules/camunda-cloud/execution-listener',
  'feel': './rules/camunda-cloud/feel',
  'feel-compatibility': './rules/camunda-cloud/feel-compatibility',
  'history-time-to-live': './rules/camunda-platform/history-time-to-live',
  'implementation': './rules/camunda-cloud/implementation',
  'inclusive-gateway': './rules/camunda-cloud/inclusive-gateway',
  'link-event': './rules/camunda-cloud/link-event',
  'loop-characteristics': './rules/camunda-cloud/loop-characteristics',
  'io-mapping': './rules/camunda-cloud/io-mapping',
  'message-reference': './rules/camunda-cloud/message-reference',
  'no-binding-type': './rules/camunda-cloud/no-binding-type',
  'no-business-id': './rules/camunda-cloud/no-business-id',
  'no-before-all-execution-listener': './rules/camunda-cloud/no-before-all-execution-listener',
  'no-candidate-users': './rules/camunda-cloud/no-candidate-users',
  'no-case-management': './rules/camunda-cloud/no-case-management',
  'no-cancel-execution-listener': './rules/camunda-cloud/no-cancel-execution-listener',
  'no-execution-listener-headers': './rules/camunda-cloud/no-execution-listener-headers',
  'no-execution-listeners': './rules/camunda-cloud/no-execution-listeners',
  'no-expression': './rules/camunda-cloud/no-expression',
  'no-interrupting-event-subprocess': './rules/camunda-cloud/no-interrupting-event-subprocess',
  'no-job-priority-definition': './rules/camunda-cloud/no-job-priority-definition',
  'no-loop': './rules/camunda-cloud/no-loop',
  'no-multiple-none-start-events': './rules/camunda-cloud/no-multiple-none-start-events',
  'no-priority-definition': './rules/camunda-cloud/no-priority-definition',
  'no-propagate-all-parent-variables': './rules/camunda-cloud/no-propagate-all-parent-variables',
  'no-signal-event-sub-process': './rules/camunda-cloud/no-signal-event-sub-process',
  'no-task-schedule': './rules/camunda-cloud/no-task-schedule',
  'no-task-listeners': './rules/camunda-cloud/no-task-listeners',
  'no-template': './rules/camunda-cloud/no-template',
  'no-version-tag': './rules/camunda-cloud/no-version-tag',
  'no-zeebe-properties': './rules/camunda-cloud/no-zeebe-properties',
  'no-zeebe-user-task': './rules/camunda-cloud/no-zeebe-user-task',
  'parallel-stages': './rules/camunda-cloud/parallel-stages',
  'priority-definition': './rules/camunda-cloud/priority-definition',
  'zeebe-user-task': './rules/camunda-cloud/zeebe-user-task',
  'secrets': './rules/camunda-cloud/secrets',
  'sequence-flow-condition': './rules/camunda-cloud/sequence-flow-condition',
  'signal-reference': './rules/camunda-cloud/signal-reference',
  'start-event-form': './rules/camunda-cloud/start-event-form',
  'stage': './rules/camunda-cloud/stage',
  'stage-name': './rules/camunda-cloud/stage-name',
  'start-event-form-embedded': './rules/camunda-cloud/start-event-form-embedded',
  'subscription': './rules/camunda-cloud/subscription',
  'task-listener': './rules/camunda-cloud/task-listener',
  'task-schedule': './rules/camunda-cloud/task-schedule',
  'timer': './rules/camunda-cloud/timer',
  'timer-past-date': './rules/camunda-cloud/timer-past-date',
  'unresolvable-secret-reference': './rules/camunda-cloud/unresolvable-secret-reference',
  'user-task-definition': './rules/camunda-cloud/user-task-definition',
  'user-task-form': './rules/camunda-cloud/user-task-form',
  'variable-name': './rules/camunda-cloud/variable-name',
  'version-tag': './rules/camunda-cloud/version-tag',
  'wait-for-completion': './rules/camunda-cloud/wait-for-completion',
  ...bpmnlintRules.reduce((rules, rule) => {
    rules[ rule ] = rule ;
    return rules;
  }, {}),
};

const configs = {
  'camunda-cloud-1-0': {
    rules: camundaCloud10Rules
  },
  'camunda-cloud-1-1': {
    rules: camundaCloud11Rules
  },
  'camunda-cloud-1-2': {
    rules: camundaCloud12Rules
  },
  'camunda-cloud-1-3': {
    rules: camundaCloud13Rules
  },
  'camunda-cloud-8-0': {
    rules: camundaCloud80Rules
  },
  'camunda-cloud-8-1': {
    rules: camundaCloud81Rules
  },
  'camunda-cloud-8-2': {
    rules: camundaCloud82Rules
  },
  'camunda-cloud-8-3': {
    rules: camundaCloud83Rules
  },
  'camunda-cloud-8-4': {
    rules: camundaCloud84Rules
  },
  'camunda-cloud-8-5': {
    rules: camundaCloud85Rules
  },
  'camunda-cloud-8-6': {
    rules: camundaCloud86Rules
  },
  'camunda-cloud-8-7': {
    rules: camundaCloud87Rules
  },
  'camunda-cloud-8-8': {
    rules: camundaCloud88Rules
  },
  'camunda-cloud-8-9': {
    rules: camundaCloud89Rules
  },
  'camunda-cloud-8-10': {
    rules: camundaCloud810Rules
  },
  'camunda-cloud-8-11': {
    rules: camundaCloud811Rules
  },
  'camunda-platform-7-19': {
    rules: camundaPlatform719Rules
  },
  'camunda-platform-7-20': {
    rules: camundaPlatform720Rules
  },
  'camunda-platform-7-21': {
    rules: camundaPlatform721Rules
  },
  'camunda-platform-7-22': {
    rules: camundaPlatform722Rules
  },
  'camunda-platform-7-23': {
    rules: camundaPlatform723Rules
  },
  'camunda-platform-7-24': {
    rules: camundaPlatform724Rules
  }
};

module.exports = {
  configs: {
    ...configs,
    'all': {
      rules: Object.keys(rules).reduce((allRules, rule) => {
        return {
          ...allRules,
          [ rule ]: Object.values(configs).reduce((type, { rules }) => {
            if (type) {
              return type;
            }

            if (rules[ rule ]) {
              return Array.isArray(rules[ rule ]) ? rules[ rule ][0] : rules[ rule ];
            }

            return type;
          }, null)
        };
      }, {})
    }
  },
  rules
};

function withConfig(rules, config) {
  let rulesWithConfig = {};

  for (let name in rules) {
    const type = Array.isArray(rules[ name ]) ? rules[ name ][0] : rules[ name ];
    rulesWithConfig[ name ] = [ type, config ];
  }

  return rulesWithConfig;
}
