// Package seed loads a dataset catalog (YAML, or JSON since JSON is valid
// YAML) and upserts it into the database.
//
// The catalog format is the one used by seed/catalog.json and by the Helm
// value backend.seed.catalog:
//
//	records:
//	  - slug: ...
//	    Name: ...
//	    Modalities: [EEG]
//
// Seeding is idempotent: datasets are matched on slug, lookup entities
// (modalities, tasks, ...) and links get deterministic UUIDv5 ids that are
// identical to the ones produced by seed/seed-datasets.py. Nothing is deleted.
package seed

import (
	"errors"
	"fmt"
	"io"
	"os"

	"sigs.k8s.io/yaml"
)

type Catalog struct {
	Records []Record `json:"records"`
}

type Record struct {
	Slug         string    `json:"slug"`
	Name         string    `json:"Name"`
	Description  *string   `json:"Description,omitempty"`
	Custodians   []string  `json:"Custodians,omitempty"`
	Modalities   []string  `json:"Modalities,omitempty"`
	Stimulation  []string  `json:"Stimulation,omitempty"`
	Tasks        []string  `json:"Tasks,omitempty"`
	Conditions   []string  `json:"Conditions,omitempty"`
	Participants *int32    `json:"Participants,omitempty"`
	AgeRange     *AgeRange `json:"AgeRange,omitempty"`
}

// AgeRange is inclusive on both ends.
type AgeRange struct {
	Min *int32 `json:"Min"`
	Max *int32 `json:"Max"`
}

// LoadFile reads, decodes and validates a catalog file.
func LoadFile(path string) (*Catalog, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, fmt.Errorf("opening catalog: %w", err)
	}
	defer func() { _ = f.Close() }()

	return Parse(f)
}

// Parse decodes and validates a catalog. Unknown fields are rejected so that
// typos (e.g. "Modality") do not silently drop data.
func Parse(r io.Reader) (*Catalog, error) {
	data, err := io.ReadAll(r)
	if err != nil {
		return nil, fmt.Errorf("reading catalog: %w", err)
	}

	// sigs.k8s.io/yaml converts YAML to JSON and decodes with encoding/json,
	// so the json struct tags apply.
	var c Catalog
	if err := yaml.UnmarshalStrict(data, &c); err != nil {
		return nil, fmt.Errorf("decoding catalog: %w", err)
	}

	if err := c.Validate(); err != nil {
		return nil, err
	}

	return &c, nil
}

// Validate checks what the database cannot: that there is something to seed,
// that slugs are unique within the catalog (the upsert would otherwise let the
// last record silently win) and that every record has an age range with both
// bounds (a missing bound would otherwise reach the database as NULL). Value
// constraints (blank or too long names, negative numbers, Min > Max) are left
// to the database.
func (c *Catalog) Validate() error {
	if len(c.Records) == 0 {
		return errors.New("invalid catalog: no records")
	}

	var errs []error

	slugs := make(map[string]int, len(c.Records))

	for i, rec := range c.Records {
		if first, dup := slugs[rec.Slug]; dup {
			errs = append(errs, fmt.Errorf("records[%d].slug: duplicate slug %q (also used by records[%d])", i, rec.Slug, first))
		} else {
			slugs[rec.Slug] = i
		}

		switch ar := rec.AgeRange; {
		case ar == nil:
			errs = append(errs, fmt.Errorf("records[%d].AgeRange: required", i))
		case ar.Min == nil || ar.Max == nil:
			errs = append(errs, fmt.Errorf("records[%d].AgeRange: both Min and Max are required", i))
		}
	}

	if err := errors.Join(errs...); err != nil {
		return fmt.Errorf("invalid catalog:\n%w", err)
	}

	return nil
}
