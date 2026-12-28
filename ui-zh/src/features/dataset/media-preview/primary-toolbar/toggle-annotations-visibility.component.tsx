import { tr } from '../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { ActionButton, Tooltip, TooltipTrigger } from '@geti-ui/ui';
import { Invisible, Visible } from '@geti-ui/ui/icons';
import { useHotkeys } from 'react-hotkeys-hook';

import { useAnnotationVisibility } from '../../../../shared/annotator/annotation-visibility-provider.component';
import { HOTKEYS } from '../../../../shared/hotkeys-definition';

export const ToggleAnnotationsVisibility = () => {
    const { isVisible, toggleVisibility } = useAnnotationVisibility();

    useHotkeys(HOTKEYS.toggleAnnotationsVisibility, toggleVisibility, [toggleVisibility]);

    return (
        <TooltipTrigger placement={'right'}>
            <ActionButton aria-label={tr("{0} annotations", isVisible ? tr('Hide') : tr('Show'))} isQuiet onPress={toggleVisibility}>
                {isVisible ? <Visible /> : <Invisible />}
            </ActionButton>
            <Tooltip>{isVisible ? tr("Hide annotations") : tr("Show annotations")}</Tooltip>
        </TooltipTrigger>
    );
};
