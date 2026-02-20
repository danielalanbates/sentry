import {ExternalLink} from '@sentry/scraps/link';

import {addErrorMessage, addSuccessMessage} from 'sentry/actionCreators/indicator';
import {useUpdateProjectSeerPreferences} from 'sentry/components/events/autofix/preferences/hooks/useUpdateProjectSeerPreferences';
import type {ProjectSeerPreferences} from 'sentry/components/events/autofix/types';
import type {CodingAgentIntegration} from 'sentry/components/events/autofix/useAutofix';
import SelectField from 'sentry/components/forms/fields/selectField';
import {t, tct} from 'sentry/locale';
import {PluginIcon} from 'sentry/plugins/components/pluginIcon';
import type {Project} from 'sentry/types/project';
import useOrganization from 'sentry/utils/useOrganization';

interface Props {
  canWrite: boolean;
  preference: ProjectSeerPreferences;
  project: Project;
  supportedIntegrations: CodingAgentIntegration[];
}

export default function BackgroundAgentPicker({
  canWrite,
  preference,
  project,
  supportedIntegrations,
}: Props) {
  const organization = useOrganization();
  const {mutate: updateProjectSeerPreferences} = useUpdateProjectSeerPreferences(project);

  const showUnifiedPrToggle = organization.features.includes(
    'seer-agent-pr-consolidation'
  );

  const isAutoTriggeredFixesEnabled = Boolean(
    project.autofixAutomationTuning && project.autofixAutomationTuning !== 'off'
  );

  const isDisabled = !canWrite || !isAutoTriggeredFixesEnabled;

  const disabledReason = isAutoTriggeredFixesEnabled
    ? undefined
    : t('Turn on Auto-Triggered Fixes to use this feature.');

  if (supportedIntegrations.length === 0) {
    return null;
  }

  const options = [
    {value: null as CodingAgentIntegration | null, label: t('Seer (default)')},
    ...supportedIntegrations.map(integration => ({
      value: integration,
      label: integration.name,
      leadingItems: <PluginIcon pluginId={integration.provider} size={16} />,
    })),
  ];

  const selectedValue =
    supportedIntegrations.find(
      integration =>
        integration.id === String(preference?.automation_handoff?.integration_id)
    ) ?? null;

  return (
    <SelectField
      disabled={isDisabled}
      disabledReason={disabledReason}
      name="integrationId"
      label={t('Coding Agent')}
      help={tct(
        'Seer will identify the root cause and hand off to an external coding agent for solutions and fixes. [docsLink:Read the docs] to learn more.',
        {
          docsLink: <ExternalLink href="https://docs.sentry.io/product/ai-in-sentry/" />,
        }
      )}
      options={options}
      value={selectedValue}
      onChange={(integration: CodingAgentIntegration | null) => {
        updateProjectSeerPreferences(
          {
            repositories: preference?.repositories || [],
            automated_run_stopping_point: preference?.automated_run_stopping_point,
            automation_handoff: integration
              ? {
                  handoff_point: 'root_cause',
                  target: 'cursor_background_agent',
                  integration_id: Number(integration.id),
                  auto_create_pr: showUnifiedPrToggle
                    ? Boolean(
                        preference?.automated_run_stopping_point &&
                        preference.automated_run_stopping_point !== 'code_changes'
                      )
                    : false,
                }
              : undefined,
          },
          {
            onSuccess: () =>
              addSuccessMessage(
                integration
                  ? tct('Started using [name] as coding agent', {
                      name: <strong>{integration.name}</strong>,
                    })
                  : t('Removed coding agent')
              ),
            onError: () =>
              addErrorMessage(
                integration
                  ? tct('Failed to set [name] as coding agent', {
                      name: <strong>{integration.name}</strong>,
                    })
                  : t('Failed to update coding agent')
              ),
          }
        );
      }}
    />
  );
}
