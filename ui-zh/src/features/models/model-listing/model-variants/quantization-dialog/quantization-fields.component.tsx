import { tr } from '../../../../../i18n/config';
// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { ReactNode, useState } from 'react';

import {
    ActionButton,
    Checkbox,
    Content,
    ContextualHelp,
    Flex,
    Grid,
    NumberField,
    Slider,
    Text,
    View,
} from '@geti-ui/ui';
import { Refresh } from '@geti-ui/ui/icons';

export const DEFAULT_QUANTIZATION_PARAMETERS = {
    accuracyDrop: 1.0,
    calibrationSize: 200,
    maxNumIterations: 10,
    hasNoMaxAccuracyDrop: true,
    usesFullCalibrationDataset: false,
};

type QuantizationFieldLayoutProps = {
    children: ReactNode;
    onReset: () => void;
};
const QuantizationFieldLayout = ({ children, onReset }: QuantizationFieldLayoutProps) => (
    <Grid columns={['1fr', '.1fr', 'size-3400', '1fr', '.2fr']} alignItems={'center'} gap={'size-200'}>
        {children}

        <ActionButton isQuiet aria-label={tr("Reset to default")} onPress={onReset}>
            <Refresh />
        </ActionButton>
    </Grid>
);

type MaxAccuracyDropFieldProps = {
    value: number;
    onChange: (value: number) => void;
    isDisabled: boolean;
    onDisabledChange: (isDisabled: boolean) => void;
    onReset: () => void;
};

export const MaxAccuracyDropField = ({
    value,
    onChange,
    isDisabled,
    onDisabledChange,
    onReset,
}: MaxAccuracyDropFieldProps) => {
    const [draftValue, setDraftValue] = useState<number | null>(null);
    const parameterValue = draftValue ?? value;

    const handleValueChange = (inputValue: number) => {
        setDraftValue(null);
        onChange(inputValue);
    };

    return (
        <QuantizationFieldLayout onReset={onReset}>
            <Text>{tr("Max accuracy drop (%)")}</Text>
            <ContextualHelp>
                <Content>
                    {tr("Maximum allowed drop in validation accuracy.")}
                    <br />
                    <br />
                    {tr("Beware that accuracy-aware quantization may take a long time when the max allowed drop is small.")}
                    <br />
                    <br />
                    {tr("Also note that the final testing accuracy may be lower than the specified validation accuracy threshold, especially for relatively small datasets.")}
                </Content>
            </ContextualHelp>
            <Flex gap={'size-100'}>
                <Slider
                    aria-label={tr("Change Max accuracy drop slider")}
                    value={parameterValue}
                    minValue={0.1}
                    maxValue={15}
                    step={0.1}
                    onChange={setDraftValue}
                    onChangeEnd={handleValueChange}
                    isFilled
                    flex={1}
                    isDisabled={isDisabled}
                />
                <NumberField
                    hideStepper
                    step={0.1}
                    value={parameterValue}
                    minValue={0.1}
                    maxValue={15}
                    onChange={handleValueChange}
                    isDisabled={isDisabled}
                    aria-label={tr("Change Max accuracy drop")}
                    formatOptions={{ maximumFractionDigits: 1 }}
                />
            </Flex>
            <Checkbox aria-label={tr("No maximum")} isSelected={isDisabled} onChange={onDisabledChange}>
                {tr("No maximum")}
            </Checkbox>
        </QuantizationFieldLayout>
    );
};

type MaxNumIterationsFieldProps = {
    value: number;
    onChange: (value: number) => void;
    isDisabled: boolean;
    onReset: () => void;
};

export const MaxNumIterationsField = ({ value, onChange, isDisabled, onReset }: MaxNumIterationsFieldProps) => {
    return (
        <QuantizationFieldLayout onReset={onReset}>
            <Text>{tr("Max number of iterations")}</Text>
            <ContextualHelp>
                <Content>
                    {tr("Maximum number of iterations of accuracy-aware quantization.")}
                    <br />
                    <br />
                    {tr("Accuracy-aware quantization iteratively removes model layers from the quantization scope until the max accuracy drop criteria is met. Limiting the number of iterations can significantly reduce the time it takes to quantize models with many layers.")}
                    <br />
                    <br />
                    {tr("This parameter is only used when a max accuracy drop is set.")}
                </Content>
            </ContextualHelp>
            <Flex gap={'size-100'}>
                <NumberField
                    hideStepper
                    step={1}
                    value={value}
                    minValue={1}
                    onChange={onChange}
                    isDisabled={isDisabled}
                    aria-label={tr("Change Max number of iterations")}
                    formatOptions={{ maximumFractionDigits: 0 }}
                    flex={1}
                />
            </Flex>
            <View />
        </QuantizationFieldLayout>
    );
};

type CalibrationDatasetSizeFieldProps = {
    value: number;
    onChange: (value: number) => void;
    maxValue: number;
    isDisabled: boolean;
    onDisabledChange: (isDisabled: boolean) => void;
    onReset: () => void;
};

export const CalibrationDatasetSizeField = ({
    value,
    onChange,
    maxValue,
    isDisabled,
    onDisabledChange,
    onReset,
}: CalibrationDatasetSizeFieldProps) => {
    const [draftValue, setDraftValue] = useState<number | null>(null);
    const parameterValue = draftValue ?? value;

    const handleValueChange = (inputValue: number) => {
        setDraftValue(null);
        onChange(inputValue);
    };

    return (
        <QuantizationFieldLayout onReset={onReset}>
            <Text>{tr("Max calibration size")}</Text>

            <ContextualHelp>
                <Content>{tr("Calibration samples will be randomly selected within the dataset")}</Content>
            </ContextualHelp>

            <Flex gap={'size-100'}>
                <Slider
                    aria-label={tr("Change Max calibration size slider")}
                    value={parameterValue}
                    minValue={1}
                    maxValue={maxValue}
                    step={1}
                    onChange={setDraftValue}
                    onChangeEnd={handleValueChange}
                    isFilled
                    flex={1}
                    isDisabled={isDisabled}
                />
                <NumberField
                    hideStepper
                    step={1}
                    value={parameterValue}
                    minValue={1}
                    maxValue={maxValue}
                    onChange={handleValueChange}
                    isDisabled={isDisabled}
                    aria-label={tr("Change Max calibration size")}
                />
            </Flex>
            <Checkbox aria-label={tr("Use full dataset")} isSelected={isDisabled} onChange={onDisabledChange}>
                {tr("Use full dataset")}
            </Checkbox>
        </QuantizationFieldLayout>
    );
};
