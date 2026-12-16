package api

import (
	"fmt"
	"testing"

	"github.com/jackc/pgx/v5/pgtype"
)

func int4Range(lower, upper *int32, lowerType, upperType pgtype.BoundType) pgtype.Range[pgtype.Int4] {
	r := pgtype.Range[pgtype.Int4]{LowerType: lowerType, UpperType: upperType, Valid: true}
	if lower != nil {
		r.Lower = pgtype.Int4{Int32: *lower, Valid: true}
	}
	if upper != nil {
		r.Upper = pgtype.Int4{Int32: *upper, Valid: true}
	}
	return r
}

func ptr(v int32) *int32 { return &v }

func TestInclusiveRange(t *testing.T) {
	cases := []struct {
		name     string
		in       pgtype.Range[pgtype.Int4]
		min, max *int32
	}{
		// Postgres stores the inclusive range 15-55 canonically as [15,56).
		{"canonical", int4Range(ptr(15), ptr(56), pgtype.Inclusive, pgtype.Exclusive), ptr(15), ptr(55)},
		{"single year", int4Range(ptr(5), ptr(6), pgtype.Inclusive, pgtype.Exclusive), ptr(5), ptr(5)},
		{"inclusive bounds", int4Range(ptr(15), ptr(55), pgtype.Inclusive, pgtype.Inclusive), ptr(15), ptr(55)},
		{"exclusive lower", int4Range(ptr(14), ptr(56), pgtype.Exclusive, pgtype.Exclusive), ptr(15), ptr(55)},
		{"no upper limit", int4Range(ptr(65), nil, pgtype.Inclusive, pgtype.Unbounded), ptr(65), nil},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got := inclusiveRange(tc.in)
			if !equalPtr(got.Min, tc.min) || !equalPtr(got.Max, tc.max) {
				t.Errorf("got [%s, %s], want [%s, %s]", show(got.Min), show(got.Max), show(tc.min), show(tc.max))
			}
		})
	}
}

func TestDatasetAgeRange(t *testing.T) {
	got, err := datasetAgeRange(int4Range(ptr(18), ptr(31), pgtype.Inclusive, pgtype.Exclusive))
	if err != nil || got != (DatasetAgeRange{Min: 18, Max: 30}) {
		t.Errorf("got %+v, %v; want {18 30}, nil", got, err)
	}

	for name, r := range map[string]pgtype.Range[pgtype.Int4]{
		"null":     {},
		"no upper": int4Range(ptr(65), nil, pgtype.Inclusive, pgtype.Unbounded),
		"no lower": int4Range(nil, ptr(10), pgtype.Unbounded, pgtype.Exclusive),
	} {
		if _, err := datasetAgeRange(r); err == nil {
			t.Errorf("%s: expected an error", name)
		}
	}
}

func equalPtr(a, b *int32) bool {
	if a == nil || b == nil {
		return a == b
	}
	return *a == *b
}

func show(v *int32) string {
	if v == nil {
		return "nil"
	}
	return fmt.Sprint(*v)
}
