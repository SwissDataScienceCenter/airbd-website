package seed

import (
	"strings"
	"testing"

	"github.com/google/uuid"
)

func TestStableIDMatchesPythonSeeder(t *testing.T) {
	// Expected values computed with uuid.uuid5 in seed/seed-datasets.py.
	cases := map[[2]string]string{
		{"dataset", "ecog-overt-speech"}: "a2659500-5a48-5a63-89d4-f57a9b8811b8",
		{string(KindModality), "EEG"}:    "e23201cb-8fd8-58ca-9829-3fe4783a5352",
	}

	for in, want := range cases {
		got := uuid.UUID(stableID(in[0], in[1]).Bytes).String()
		if got != want {
			t.Errorf("stableID(%q, %q) = %s, want %s", in[0], in[1], got, want)
		}
	}
}

func TestLoadBundledCatalog(t *testing.T) {
	c, err := LoadFile("../../../seed/catalog.json")
	if err != nil {
		t.Fatalf("bundled catalog should be valid: %v", err)
	}

	if len(c.Records) == 0 {
		t.Fatal("bundled catalog has no records")
	}
}

func TestParse(t *testing.T) {
	cases := []struct {
		name    string
		input   string
		wantErr []string // substrings; empty means valid
	}{
		{
			name:  "minimal",
			input: `{"records":[{"slug":"a","Name":"A","AgeRange":{"Min":1,"Max":2}}]}`,
		},
		{
			name: "full",
			input: `{"records":[{"slug":"a","Name":"A","Description":"d","Custodians":["Org"],
				"Modalities":["EEG"],"Stimulation":[],"Tasks":["Rest"],"Conditions":["Healthy"],
				"Participants":3,"AgeRange":{"Min":0,"Max":0}}]}`,
		},
		{
			name:    "no records",
			input:   `{"records":[]}`,
			wantErr: []string{"no records"},
		},
		{
			name:    "duplicate slug",
			input:   `{"records":[{"slug":"a","Name":"A","AgeRange":{"Min":1,"Max":2}},{"slug":"a","Name":"B","AgeRange":{"Min":1,"Max":2}}]}`,
			wantErr: []string{`records[1].slug: duplicate slug "a" (also used by records[0])`},
		},
		{
			name:    "age range missing",
			input:   `{"records":[{"slug":"a","Name":"A"}]}`,
			wantErr: []string{"records[0].AgeRange: required"},
		},
		{
			name:    "age range incomplete",
			input:   `{"records":[{"slug":"a","Name":"A","AgeRange":{"Min":10}}]}`,
			wantErr: []string{"both Min and Max are required"},
		},
		{
			name:    "fractional participants",
			input:   `{"records":[{"slug":"a","Name":"A","Participants":1.5,"AgeRange":{"Min":1,"Max":2}}]}`,
			wantErr: []string{"decoding catalog"},
		},
		{
			// Value constraints are the database's job, not the parser's.
			name:  "values left to the database",
			input: `{"records":[{"slug":"","Name":"  ","Tasks":[""],"Participants":-1,"AgeRange":{"Min":10,"Max":5}}]}`,
		},
		{
			name:    "reports all errors",
			input:   `{"records":[{"slug":"a","Name":"A","AgeRange":{"Max":1}},{"slug":"a","Name":"B"}]}`,
			wantErr: []string{"records[0].AgeRange", "records[1].slug: duplicate", "records[1].AgeRange: required"},
		},
		{
			name:    "unknown field",
			input:   `{"records":[{"slug":"a","Name":"A","Modality":["EEG"],"AgeRange":{"Min":1,"Max":2}}]}`,
			wantErr: []string{`unknown field "Modality"`},
		},
		{
			name:  "yaml",
			input: "records:\n  - slug: a\n    Name: A\n    Modalities: [EEG]\n    AgeRange: {Min: 1, Max: 2}\n",
		},
		{
			name:    "yaml duplicate key",
			input:   "records:\n  - slug: a\n    slug: b\n    Name: A\n",
			wantErr: []string{"decoding catalog"},
		},
		{
			name:    "not a catalog",
			input:   "- slug: a\n",
			wantErr: []string{"decoding catalog"},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			_, err := Parse(strings.NewReader(tc.input))

			if len(tc.wantErr) == 0 {
				if err != nil {
					t.Fatalf("unexpected error: %v", err)
				}
				return
			}

			if err == nil {
				t.Fatalf("expected error containing %q, got nil", tc.wantErr)
			}

			for _, want := range tc.wantErr {
				if !strings.Contains(err.Error(), want) {
					t.Errorf("error %q does not contain %q", err, want)
				}
			}
		})
	}
}

// Kind values feed into stable ids; changing one would duplicate every entity
// of that kind on the next seed. Every Kind must also have exactly one facet.
func TestKinds(t *testing.T) {
	want := map[Kind]string{
		KindModality:     "modality",
		KindStimulation:  "stimulation",
		KindCondition:    "condition",
		KindTask:         "task",
		KindOrganization: "organization",
	}

	if len(Kinds) != len(want) {
		t.Errorf("Kinds has %d entries, want %d", len(Kinds), len(want))
	}

	for _, k := range Kinds {
		if string(k) != want[k] {
			t.Errorf("Kind %q changed, want %q", k, want[k])
		}
	}

	perKind := map[Kind]int{}
	for _, f := range facets {
		perKind[f.kind]++
	}

	for _, k := range Kinds {
		if perKind[k] != 1 {
			t.Errorf("Kind %q has %d facets, want 1", k, perKind[k])
		}
	}

	if len(facets) != len(Kinds) {
		t.Errorf("%d facets for %d kinds", len(facets), len(Kinds))
	}
}
