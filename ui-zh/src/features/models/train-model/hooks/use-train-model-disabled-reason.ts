import { tr } from '../../../../i18n/config';
// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { useGetDatasetItems } from 'hooks/use-get-dataset-items.hook';

import { pluralizeItems } from '../../../../shared/util';

const MIN_NUMBER_OF_ANNOTATED_ITEMS = 3;
const listFormatter = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });
const pluralRules = new Intl.PluralRules('en');

const conjugateToBe = (count: number) => (pluralRules.select(count) === 'one' ? 'is' : 'are');

export const useTrainModelDisabledReason = () => {
    const { totalCount, isPending: isTotalPending } = useGetDatasetItems({ annotationStatus: 'with_annotations' });
    const { totalCount: trainingSubsetSize, isPending: isTrainingPending } = useGetDatasetItems({
        annotationStatus: 'with_annotations',
        subsets: ['training'],
    });
    const { totalCount: testingSubsetSize, isPending: isTestingPending } = useGetDatasetItems({
        annotationStatus: 'with_annotations',
        subsets: ['testing'],
    });
    const { totalCount: validationSubsetSize, isPending: isValidationPending } = useGetDatasetItems({
        annotationStatus: 'with_annotations',
        subsets: ['validation'],
    });
    const { totalCount: reviewedUnassignedSubsetSize, isPending: isReviewedUnassignedPending } = useGetDatasetItems({
        annotationStatus: 'with_annotations',
        subsets: ['unassigned'],
    });
    const { totalCount: unassignedSubsetSize, isPending: isUnassignedPending } = useGetDatasetItems({
        subsets: ['unassigned'],
    });

    if (
        isTotalPending ||
        isTrainingPending ||
        isTestingPending ||
        isValidationPending ||
        isReviewedUnassignedPending ||
        isUnassignedPending
    ) {
        return { reason: undefined };
    }

    if (totalCount < MIN_NUMBER_OF_ANNOTATED_ITEMS) {
        return {
            reason:
                (tr("In order to train a model, you need to annotate at least 3 items in your dataset, although we") + " ") +
                tr("recommend annotating several more for better results."),
        };
    }

    const subsetSizes = [
        { name: 'training', value: trainingSubsetSize },
        { name: 'validation', value: validationSubsetSize },
        { name: 'testing', value: testingSubsetSize },
    ];

    const emptySubsets = subsetSizes.filter(({ value }) => value === 0);

    if (emptySubsets.length === 0 || emptySubsets.length <= reviewedUnassignedSubsetSize) {
        return { reason: undefined };
    }

    const emptySubsetNames = emptySubsets.map(({ name }) => name);
    const emptySubsetText =
        emptySubsetNames.length === 1
            ? tr("{0} subset is", emptySubsetNames[0])
            : tr("{0} subsets are", listFormatter.format(emptySubsetNames));

    const unannotatedUnassignedSize = unassignedSubsetSize - reviewedUnassignedSubsetSize;

    let assignmentDetail: string;

    if (reviewedUnassignedSubsetSize > 0 && unannotatedUnassignedSize > 0) {
        assignmentDetail =
            tr("there are {0} reviewed {1} ready", reviewedUnassignedSubsetSize, pluralizeItems(reviewedUnassignedSubsetSize)) +
            (" " + tr("to assign and") + " ") +
            tr("{0} {1} that still need annotation", unannotatedUnassignedSize, pluralizeItems(unannotatedUnassignedSize)) +
            tr("before they can be assigned");
    } else if (reviewedUnassignedSubsetSize > 0) {
        assignmentDetail =
            tr("there are {0} reviewed", reviewedUnassignedSubsetSize) +
            tr("{0} left to assign", pluralizeItems(reviewedUnassignedSubsetSize));
    } else if (unannotatedUnassignedSize > 0) {
        assignmentDetail =
            tr("there {0} {1}", conjugateToBe(unannotatedUnassignedSize), unannotatedUnassignedSize) +
            tr("{0} that still need annotation before they", pluralizeItems(unannotatedUnassignedSize)) +
            tr("can be assigned");
    } else {
        assignmentDetail = tr("there are no unassigned items available to redistribute");
    }

    return {
        reason:
            (tr("In order to train a model, each subset (training, validation, testing) needs at least one item.") + " ") +
            tr("This condition is currently not satisfiable, because the {0} empty and", emptySubsetText) +
            `${assignmentDetail}.`,
    };
};
