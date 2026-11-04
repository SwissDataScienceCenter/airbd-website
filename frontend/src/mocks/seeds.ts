const GONDOR_HOSPITAL = "Gondor University Hospitals";
const RIVENDELL_HOSPITAL = "Rivendell University Hospital";
const GONDOR_UNI = "University of Gondor";
const EREBOR_UNI = "University of Erebor";
const NUMENOR_HOSPITAL = "Numenor University Hospital";
const BIOENG_CENTER = "Center for Bioengineering";

const GONDOR_ETHICS = "Ethics Committee of Gondor";
const EREBOR_ETHICS = "Ethics Committee of Erebor";
const HUMAN_RESEARCH_ACT = "Swiss Human Research Act";

const SLEEP_STAGES = [
  "Sleep-stage-N1",
  "Sleep-stage-N2",
  "Sleep-stage-N3",
  "Sleep-stage-REM",
];

/** The data use terms every demo dataset shares, naming its custodian. */
const terms = (custodian: string) =>
  `Used only for the approved partner project, under a data use agreement between ${custodian} and the partner's institution. No attempt may be made to identify a participant.`;

export const datasets = [
  {
    id: "rest-eeg-emg-parkinsons",
    title: "Rest EEG and EMG on and off medication in Parkinson's disease",
    dataOwner: "airbd-data-owner",
    token: "PDREST",
    custodian: [GONDOR_HOSPITAL, RIVENDELL_HOSPITAL],
    // The permissions editor prototype's 96 participants, drawn in the same order, less one
    // who left the dataset.
    store: {
      seed: 11,
      participants: 96,
      sites: ["GVA", "GVA", "BRN"],
      age: [42, 83],
      male: 0.55,
      diagnoses: [
        {
          level: "PD",
          description: "Parkinson's disease",
          snomed: "49049000",
          count: 58,
          also: {
            column: "medication",
            description: "Dopaminergic medication at the recording",
            values: [
              ["ON", 0.6],
              ["OFF", 0.4],
            ],
          },
        },
        {
          level: "HC",
          description: "Healthy control",
          snomed: "102512003",
          count: 38,
        },
      ],
      secondSession: 0.4,
      recordings: [
        {
          datatype: "eeg",
          suffix: "eeg",
          task: {
            name: "rest",
            description: "Rest with the eyes open, then closed",
          },
          channels: [{ type: "EEG", count: 32, rate: 1000 }],
          minutes: [8, 12],
        },
        {
          datatype: "emg",
          suffix: "emg",
          task: {
            name: "rest",
            description: "Rest with the eyes open, then closed",
          },
          channels: [{ type: "EMG", count: 4, rate: 2000 }],
          minutes: [8, 12],
        },
      ],
      instruments: [
        {
          task: {
            name: "updrs3",
            description: "UPDRS part III, the motor examination",
          },
          loinc: "77720-1",
          level: "PD",
        },
      ],
      labels: { tags: ["Eyes-open", "Eyes-closed"], coverage: 0.85 },
      description: {
        Abstract:
          "Resting-state electroencephalography (EEG) with surface electromyography (EMG) of the forearms, from people with Parkinson's disease recorded both on and off their usual dopaminergic medication, and from healthy adults of a similar age. Each session pairs a few minutes of rest with the eyes open and closed with the motor examination of the Unified Parkinson's Disease Rating Scale, so that changes in cortical rhythms and tremor can be related to the motor state.",
        Authors: ["Hélène Martin", "Lukas Steiner"],
        Keywords: [
          "Parkinson's disease",
          "dopaminergic medication",
          "resting state",
          "tremor",
        ],
        EthicsApprovals: [GONDOR_ETHICS, EREBOR_ETHICS],
        RecordingSetting: ["resting"],
        PopulationDescription:
          "Adults with idiopathic Parkinson's disease, off medication after an overnight withdrawal and again on it, and healthy adults of a similar age.",
        CollectionPeriod: "2021-02/2025-11",
        DataUseTerms: terms(GONDOR_HOSPITAL),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [
        { date: "2025-05-20", text: "Published" },
        { date: "2025-11-18", text: "Participants added" },
        {
          date: "2026-03-10",
          text: "Medication state added for every participant",
        },
      ],
    },
    withdrawals: [
      {
        participant: "sub-BRN005",
        date: "2026-09-12",
        at: "2026-09-12T09:30:00+02:00",
        by: "airbd-data-owner",
        note: "Request from the study team",
      },
    ],
  },
  {
    id: "sleep-eeg-depression-insomnia",
    title: "Sleep EEG in depression and insomnia",
    dataOwner: "martin-vogel",
    token: "SLEEPEEG",
    custodian: [GONDOR_UNI],
    store: {
      seed: 23,
      participants: 180,
      age: [21, 68],
      male: 0.45,
      diagnoses: [
        {
          level: "MDD",
          description: "Major depressive disorder",
          snomed: "370143000",
          count: 70,
        },
        {
          level: "INS",
          description: "Insomnia",
          snomed: "193462001",
          count: 60,
        },
        {
          level: "HC",
          description: "Healthy control",
          snomed: "102512003",
          count: 50,
        },
      ],
      recordings: [
        {
          datatype: "eeg",
          suffix: "eeg",
          task: {
            name: "sleep",
            description: "A night of sleep in the laboratory",
          },
          channels: [
            { type: "EEG", count: 128, rate: 500 },
            { type: "ECG", count: 2, rate: 500 },
            { type: "EMG", count: 3, rate: 500 },
            { type: "RESP", count: 2, rate: 500 },
          ],
          minutes: [360, 540],
        },
      ],
      instruments: [
        {
          task: {
            name: "phq9",
            description: "PHQ-9, filled in on the evening of the recording",
          },
          loinc: "44249-1",
        },
      ],
      labels: { tags: SLEEP_STAGES, coverage: 0.61 },
      description: {
        Abstract:
          "High-density electroencephalography (EEG) over a full night in the sleep laboratory, with the electrocardiogram, chin and leg electromyography and respiration, from adults with major depressive disorder, adults with insomnia and healthy adults. Sleep stages are scored by trained scorers for the nights scored so far, and each participant completed the PHQ-9 depression questionnaire on the evening of the recording.",
        Authors: ["Isabelle Roux", "Daniel Kälin"],
        Keywords: [
          "sleep",
          "depression",
          "insomnia",
          "high-density EEG",
          "sleep staging",
        ],
        Funding: [GONDOR_UNI],
        EthicsApprovals: [GONDOR_ETHICS],
        RecordingSetting: ["overnight-sleep"],
        PopulationDescription:
          "Adults with major depressive disorder or chronic insomnia, and healthy adults with no sleep complaint.",
        CollectionPeriod: "2019-09/2025-06",
        DataUseTerms: terms(GONDOR_UNI),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [
        { date: "2025-09-15", text: "Published" },
        { date: "2026-02-24", text: "Sleep stages added for more nights" },
        { date: "2026-09-08", text: "Participants added" },
      ],
    },
  },
  {
    id: "lfp-deep-brain-stimulation",
    title: "Local field potentials during deep brain stimulation programming",
    dataOwner: "airbd-data-owner",
    token: "DBSLFP",
    custodian: [GONDOR_HOSPITAL],
    upload: {
      seed: 71,
      age: [46, 74],
      male: 0.6,
      diagnoses: [
        {
          level: "PD",
          description: "Parkinson's disease",
          snomed: "49049000",
          count: 1,
        },
      ],
      recordings: [
        {
          datatype: "ieeg",
          suffix: "ieeg",
          task: {
            name: "programming",
            description:
              "Each contact and amplitude stepped through at a programming visit",
          },
          channels: [{ type: "DBS", count: 8, rate: 2048 }],
          minutes: [30, 90],
        },
      ],
      instruments: [
        {
          task: {
            name: "updrs3",
            description: "UPDRS part III, the motor examination",
          },
          loinc: "77720-1",
        },
      ],
      labels: { tags: ["Experimental-stimulus"], coverage: 1 },
      description: { ApplicableLegislation: [HUMAN_RESEARCH_ACT] },
    },
  },
  {
    id: "stereo-eeg-presurgical-epilepsy",
    title: "Stereo-EEG in presurgical epilepsy monitoring",
    dataOwner: "thomas-gerber",
    token: "SEEGPRESURGICAL",
    custodian: [RIVENDELL_HOSPITAL],
    store: {
      seed: 37,
      participants: 22,
      age: [16, 58],
      male: 0.5,
      diagnoses: [
        {
          level: "FE",
          description: "Focal epilepsy",
          snomed: "230381009",
          count: 22,
        },
      ],
      recordings: [
        {
          datatype: "ieeg",
          suffix: "ieeg",
          task: {
            name: "monitoring",
            description: "Continuous recording during presurgical monitoring",
          },
          channels: [{ type: "SEEG", count: [80, 180], rate: 2048 }],
          minutes: [360, 1440],
        },
      ],
      labels: {
        tags: [
          "Electroencephalographic-seizure",
          "Focal-onset-epileptic-seizure",
        ],
        coverage: 0.77,
      },
      description: {
        Abstract:
          "Stereo-electroencephalography (stereo-EEG) from depth electrodes implanted to locate the seizure onset zone before epilepsy surgery. Each participant carries between 80 and 180 contacts, recorded continuously for days of monitoring, and the recordings scored so far mark electroencephalographic seizures and focal-onset epileptic seizures.",
        Authors: ["Andrea Baumann", "Pierre Lambert"],
        Keywords: [
          "epilepsy surgery",
          "seizure onset zone",
          "intracranial EEG",
        ],
        Funding: ["Swiss National Science Foundation"],
        EthicsApprovals: [EREBOR_ETHICS],
        RecordingSetting: ["clinical-monitoring"],
        PopulationDescription:
          "Adolescents and adults with drug-resistant focal epilepsy, evaluated for surgery.",
        CollectionPeriod: "2017-01/2024-12",
        DataUseTerms: terms(RIVENDELL_HOSPITAL),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [
        { date: "2025-06-30", text: "Published" },
        {
          date: "2026-07-21",
          text: "Seizure labels added for more recordings",
        },
      ],
    },
  },
  {
    id: "ecog-overt-speech",
    title: "ECoG during overt speech",
    dataOwner: "claire-dubois",
    token: "ECOGSPEECH",
    custodian: [GONDOR_HOSPITAL],
    store: {
      seed: 41,
      participants: 9,
      age: [17, 52],
      male: 0.55,
      diagnoses: [
        { level: "EP", description: "Epilepsy", snomed: "84757009", count: 9 },
      ],
      recordings: [
        {
          datatype: "ieeg",
          suffix: "ieeg",
          task: {
            name: "speech",
            description: "Reading words and sentences aloud",
          },
          channels: [
            { type: "ECOG", count: 256, rate: 2000 },
            { type: "AUDIO", count: 1, rate: 48000 },
          ],
          minutes: [20, 45],
        },
      ],
      labels: { tags: ["Speak"], coverage: 1 },
      description: {
        Abstract:
          "High-density electrocorticography (ECoG) from grids placed for clinical epilepsy monitoring, recorded while participants read words and sentences aloud, with the audio of their speech on the same clock. Every recording marks when each utterance is spoken.",
        Authors: ["Camille Favre"],
        Keywords: ["speech", "electrocorticography", "speech decoding"],
        EthicsApprovals: [GONDOR_ETHICS],
        RecordingSetting: ["task"],
        PopulationDescription:
          "Adolescents and adults with epilepsy, implanted with subdural grids for clinical monitoring.",
        DataUseTerms: terms(GONDOR_HOSPITAL),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [{ date: "2025-11-04", text: "Published" }],
    },
  },
  {
    id: "resting-meg-healthy-ageing",
    title: "Resting-state MEG across healthy ageing",
    dataOwner: "jonas-albrecht",
    token: "MEGAGEING",
    custodian: [NUMENOR_HOSPITAL],
    store: {
      seed: 53,
      participants: 540,
      age: [20, 89],
      male: 0.48,
      diagnoses: [
        {
          level: "HC",
          description: "Healthy adult",
          snomed: "102512003",
          count: 540,
        },
      ],
      recordings: [
        {
          datatype: "meg",
          suffix: "meg",
          task: { name: "rest", description: "Rest with the eyes closed" },
          channels: [
            { type: "MEGMAG", count: 102, rate: 1000 },
            { type: "MEGGRADPLANAR", count: 204, rate: 1000 },
            { type: "EEG", count: 32, rate: 1000 },
          ],
          minutes: [8, 10],
        },
        { datatype: "anat", suffix: "T1w", once: true },
      ],
      description: {
        Abstract:
          "Magnetoencephalography (MEG) at rest with the eyes closed, with simultaneous EEG and a T1-weighted structural MRI, from healthy adults between their twenties and their late eighties, recruited to cover each decade of the adult lifespan.",
        Authors: ["Katharina Lenz", "Felix Hartmann"],
        Keywords: [
          "ageing",
          "resting state",
          "magnetoencephalography",
          "lifespan",
        ],
        EthicsApprovals: [
          "Ethics Committee of Numenor University Hospital",
        ],
        RecordingSetting: ["resting"],
        PopulationDescription:
          "Healthy adults with no neurological or psychiatric diagnosis, recruited in equal numbers per decade of age.",
        CollectionPeriod: "2016-04/2023-09",
        DataUseTerms: terms(NUMENOR_HOSPITAL),
        ApplicableLegislation: ["EU General Data Protection Regulation"],
        DeidentificationStatus: "anonymised",
      },
      promotions: [
        { date: "2025-04-14", text: "Published" },
        { date: "2025-12-02", text: "Participants added" },
      ],
    },
  },
  {
    id: "motor-imagery-eeg-stroke",
    title: "Motor imagery EEG in stroke rehabilitation",
    dataOwner: "elena-moretti",
    token: "MOTORIMAGERY",
    custodian: [BIOENG_CENTER],
    store: {
      seed: 67,
      participants: 48,
      age: [33, 84],
      male: 0.6,
      diagnoses: [
        { level: "STR", description: "Stroke", snomed: "230690007", count: 48 },
      ],
      recordings: [
        {
          datatype: "eeg",
          suffix: "eeg",
          task: {
            name: "motorimagery",
            description:
              "Imagining a grasp with the affected hand, cued on a screen",
          },
          channels: [{ type: "EEG", count: 64, rate: 1000 }],
          minutes: [30, 50],
        },
        {
          datatype: "emg",
          suffix: "emg",
          task: {
            name: "motorimagery",
            description:
              "Imagining a grasp with the affected hand, cued on a screen",
          },
          channels: [{ type: "EMG", count: 4, rate: 2000 }],
          minutes: [30, 50],
        },
      ],
      labels: { tags: ["Imagine"], coverage: 1 },
      description: {
        Abstract:
          "EEG and forearm EMG from people in rehabilitation after a stroke, recorded while they imagine grasping with the affected hand on a cue, for developing brain-computer interfaces that support motor recovery. Every recording marks each imagery period.",
        Authors: ["Laura Bianchi"],
        Keywords: [
          "stroke",
          "motor imagery",
          "brain-computer interface",
          "rehabilitation",
        ],
        Funding: [BIOENG_CENTER],
        EthicsApprovals: [GONDOR_ETHICS],
        RecordingSetting: ["task"],
        PopulationDescription:
          "Adults in the first year after an ischaemic or haemorrhagic stroke, with a weakened upper limb.",
        CollectionPeriod: "2022-03/2025-10",
        DataUseTerms: terms(BIOENG_CENTER),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [
        { date: "2026-01-27", text: "Published" },
        { date: "2026-08-25", text: "Participants added" },
      ],
    },
  },
  {
    id: "tms-eeg-major-depression",
    title: "TMS-EEG excitability in major depression",
    dataOwner: null,
    token: "TMSEEG",
    custodian: [GONDOR_HOSPITAL],
    store: {
      seed: 71,
      participants: 40,
      age: [22, 64],
      male: 0.4,
      diagnoses: [
        {
          level: "MDD",
          description: "Major depressive disorder",
          snomed: "370143000",
          count: 40,
        },
      ],
      secondSession: 1,
      recordings: [
        {
          datatype: "eeg",
          suffix: "eeg",
          task: {
            name: "tms",
            description:
              "Single and paired pulses over the left dorsolateral prefrontal cortex",
          },
          channels: [{ type: "EEG", count: 64, rate: 5000 }],
          minutes: [40, 70],
        },
      ],
      instruments: [
        {
          task: { name: "phq9", description: "PHQ-9, at each session" },
          loinc: "44249-1",
        },
      ],
      labels: { tags: ["Experimental-stimulus"], coverage: 1 },
      description: {
        Abstract:
          "EEG responses to transcranial magnetic stimulation (TMS) of the left dorsolateral prefrontal cortex in adults with major depressive disorder, before and after a course of treatment, as markers of cortical excitability. Every recording marks each pulse, and the PHQ-9 was filled in at each session.",
        Authors: ["Mathieu Girard"],
        Keywords: [
          "transcranial magnetic stimulation",
          "depression",
          "cortical excitability",
        ],
        EthicsApprovals: [GONDOR_ETHICS],
        RecordingSetting: ["task"],
        PopulationDescription:
          "Adults with a current episode of major depressive disorder, recorded before and after treatment.",
        CollectionPeriod: "2020-01/2024-06",
        DataUseTerms: terms(GONDOR_HOSPITAL),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [{ date: "2025-07-08", text: "Published" }],
    },
  },
  {
    id: "surface-emg-spinal-cord-injury",
    title: "Surface EMG after spinal cord injury",
    dataOwner: "reto-zimmermann",
    token: "SCIEMG",
    custodian: [EREBOR_UNI],
    store: {
      seed: 83,
      participants: 31,
      male: 0.78,
      diagnoses: [
        {
          level: "SCI",
          description: "Spinal cord injury",
          snomed: "90584004",
          count: 31,
        },
      ],
      recordings: [
        {
          datatype: "emg",
          suffix: "emg",
          task: {
            name: "grasp",
            description:
              "Attempting to grasp during functional electrical stimulation",
          },
          channels: [{ type: "EMG", count: 16, rate: 2000 }],
          minutes: [20, 40],
        },
      ],
      labels: { tags: ["Grasp"], coverage: 0.65 },
      description: {
        Abstract:
          "Surface electromyography (EMG) from sixteen forearm and hand muscles of people with a cervical spinal cord injury, recorded while they attempt to grasp with the help of functional electrical stimulation, to detect residual movement intent.",
        Authors: ["Simon Brügger"],
        Keywords: [
          "spinal cord injury",
          "functional electrical stimulation",
          "movement intent",
        ],
        EthicsApprovals: [EREBOR_ETHICS],
        RecordingSetting: ["task"],
        PopulationDescription:
          "Adults with a cervical spinal cord injury and some residual hand function.",
        CollectionPeriod: "2021-05/2024-11",
        DataUseTerms: terms(EREBOR_UNI),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [
        { date: "2025-10-13", text: "Published" },
        { date: "2026-05-18", text: "Grasp labels added for more recordings" },
      ],
    },
  },
  {
    id: "paediatric-polysomnography",
    title: "Paediatric polysomnography",
    dataOwner: "nathalie-perrin",
    token: "PAEDIATRICPSG",
    custodian: [GONDOR_HOSPITAL],
    store: {
      seed: 97,
      participants: 210,
      age: [0, 17],
      male: 0.55,
      recordings: [
        {
          datatype: "eeg",
          suffix: "eeg",
          task: {
            name: "sleep",
            description: "A night of clinical polysomnography",
          },
          channels: [
            { type: "EEG", count: 6, rate: 256 },
            { type: "ECG", count: 1, rate: 256 },
            { type: "EMG", count: 3, rate: 256 },
            { type: "RESP", count: 3, rate: 256 },
          ],
          minutes: [420, 600],
        },
      ],
      labels: { tags: SLEEP_STAGES, coverage: 1 },
      description: {
        Abstract:
          "Clinical overnight polysomnography of children and adolescents referred to the paediatric sleep laboratory, with EEG, the electrocardiogram, electromyography and respiration, and the sleep stages scored by the clinical team for every night.",
        Authors: ["Sophie Rochat", "Yann Bonvin"],
        EthicsApprovals: [GONDOR_ETHICS],
        RecordingSetting: ["overnight-sleep"],
        PopulationDescription:
          "Children and adolescents referred for a suspected sleep disorder.",
        CollectionPeriod: "2015-01/2025-12",
        DataUseTerms: terms(GONDOR_HOSPITAL),
        ApplicableLegislation: [HUMAN_RESEARCH_ACT],
        DeidentificationStatus: "coded",
      },
      promotions: [
        { date: "2026-02-16", text: "Published" },
        { date: "2026-09-22", text: "Participants added" },
      ],
    },
  },
];
