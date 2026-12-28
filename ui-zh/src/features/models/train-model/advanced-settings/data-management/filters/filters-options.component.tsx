import { tr } from '../../../../../../i18n/config';
// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { Checkbox, Content, ContextualHelp, Flex, NumberField, Text } from '@geti-ui/ui';

import { ResetButton } from '../../components/reset-button.component';
import { FilterConfigurableParameterGroup, FilterConfigurableParameters } from './utils';

type FilterOptionTooltipProps = {
    description: string;
};

const FilterOptionContextualHelp = ({ description }: FilterOptionTooltipProps) => {
    return (
        <ContextualHelp variant='info'>
            <Content>
                <Text>{description}</Text>
            </Content>
        </ContextualHelp>
    );
};

type FilterOptionProps = {
    filterParameter: FilterConfigurableParameterGroup;
    onFilterChange: (newFilterConfigurableParameters: FilterConfigurableParameters) => void;
};

const FilterOption = ({ filterParameter, onFilterChange }: FilterOptionProps) => {
    const { description, name, parameters, key } = filterParameter;
    const [enableParameter, configurableParameter] = parameters;
    const isUnlimited = !enableParameter.value;

    const handleToggleChange = (newIsUnlimited: boolean) => {
        onFilterChange([{ ...enableParameter, value: !newIsUnlimited }, configurableParameter]);
    };

    const handleParameterChange = (newValue: number) => {
        onFilterChange([enableParameter, { ...configurableParameter, value: newValue }]);
    };

    const handleReset = () => {
        onFilterChange([
            { ...enableParameter, value: enableParameter.default_value },
            { ...configurableParameter, value: configurableParameter.default_value },
        ]);
    };

    const toggleName = key.toLocaleLowerCase().includes('min')
        ? tr("No minimum")
        : key.toLocaleLowerCase().includes('max')
          ? tr("No maximum")
          : tr("Unlimited");

    return (
        <>
            <Text gridColumn={'1/2'}>
                {tr(name)} <FilterOptionContextualHelp description={tr(description)} />
            </Text>
            <Flex gap={'size-200'} gridColumn={'2/3'}>
                <NumberField
                    aria-label={tr("Change {0}", configurableParameter.name)}
                    minValue={configurableParameter.min_value ?? undefined}
                    maxValue={configurableParameter.max_value ?? undefined}
                    step={1}
                    value={configurableParameter.value}
                    isDisabled={isUnlimited}
                    onChange={handleParameterChange}
                    hideStepper
                    width={'size-900'}
                />

                <Checkbox
                    isEmphasized
                    isSelected={isUnlimited}
                    onChange={handleToggleChange}
                    aria-label={tr("Toggle {0}", configurableParameter.name)}
                >
                    {toggleName}
                </Checkbox>
            </Flex>

            <ResetButton gridColumn={'3/4'} onPress={handleReset} aria-label={tr("Reset {0}", configurableParameter.name)} />
        </>
    );
};

type FiltersOptionsProps = {
    filterParameters: FilterConfigurableParameterGroup[];
    onFilterChange: (key: string, newFilterConfigurableParameters: FilterConfigurableParameters) => void;
};

export const FiltersOptions = ({ filterParameters, onFilterChange }: FiltersOptionsProps) => {
    return (
        <>
            {filterParameters.map((filterParameter) => (
                <FilterOption
                    key={filterParameter.key}
                    filterParameter={filterParameter}
                    onFilterChange={(parameters) => onFilterChange(filterParameter.key, parameters)}
                />
            ))}
        </>
    );
};
