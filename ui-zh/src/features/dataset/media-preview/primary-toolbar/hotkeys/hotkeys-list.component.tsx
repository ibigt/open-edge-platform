import { tr } from '../../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { Divider, Grid, Keyboard, Text } from '@geti-ui/ui';

import { formatHotkeyForDisplay, HOTKEYS } from '../../../../../shared/hotkeys-definition';
import { useAvailableTools } from '../../../../annotator/tools/annotator-tools/use-available-tools';

interface HotkeyItemProps {
    hotkeyName: string;
    hotkey: string;
}

const HotkeyItem = ({ hotkeyName, hotkey }: HotkeyItemProps) => {
    return (
        <>
            <Text>{hotkeyName}</Text>
            <Keyboard>{hotkey}</Keyboard>
        </>
    );
};

export const HotkeysList = () => {
    const availableTools = useAvailableTools();
    const submitHotkey = formatHotkeyForDisplay(HOTKEYS.submit);
    const submitAlternativeHotkey = formatHotkeyForDisplay(HOTKEYS.submitAlternative);

    return (
        <Grid columns={['2fr', '1fr']} rowGap={'size-100'}>
            <HotkeyItem
                hotkeyName={tr("Submit annotations/predictions")}
                hotkey={tr("{0} or {1}", submitHotkey, submitAlternativeHotkey)}
            />
            <Divider size='S' gridColumn={'1/-1'} />
            <HotkeyItem hotkeyName={tr("Previous media")} hotkey={formatHotkeyForDisplay(HOTKEYS.previousMedia)} />
            <HotkeyItem hotkeyName={tr("Next media")} hotkey={formatHotkeyForDisplay(HOTKEYS.nextMedia)} />
            <Divider size='S' gridColumn={'1/-1'} />
            {availableTools.map((tool) => (
                <HotkeyItem key={tool.label} hotkeyName={tool.label} hotkey={formatHotkeyForDisplay(tool.hotkey)} />
            ))}
            <Divider size='S' gridColumn={'1/-1'} />
            <HotkeyItem hotkeyName={tr("Undo")} hotkey={formatHotkeyForDisplay(HOTKEYS.undo)} />
            <HotkeyItem
                hotkeyName={tr("Redo")}
                hotkey={tr("{0} or {1}", formatHotkeyForDisplay(HOTKEYS.redo), formatHotkeyForDisplay(HOTKEYS.redoAlt))}
            />
            <HotkeyItem
                hotkeyName={tr("Delete selected annotation")}
                hotkey={formatHotkeyForDisplay(HOTKEYS.deleteAnnotation)}
            />
            <HotkeyItem
                hotkeyName={tr("Show or hide all annotations")}
                hotkey={formatHotkeyForDisplay(HOTKEYS.toggleAnnotationsVisibility)}
            />
            <HotkeyItem
                hotkeyName={tr("Select all annotations")}
                hotkey={formatHotkeyForDisplay(HOTKEYS.selectAllAnnotations)}
            />
            <HotkeyItem
                hotkeyName={tr("Deselect all annotations")}
                hotkey={formatHotkeyForDisplay(HOTKEYS.deselectAllAnnotations)}
            />
            <HotkeyItem
                hotkeyName={tr("Select next annotation")}
                hotkey={formatHotkeyForDisplay(HOTKEYS.selectNextAnnotation)}
            />
            <Divider size='S' gridColumn={'1/-1'} />
            <HotkeyItem hotkeyName={tr("Reset zoom")} hotkey={formatHotkeyForDisplay(HOTKEYS.fitToScreen)} />
        </Grid>
    );
};
