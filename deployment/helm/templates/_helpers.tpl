{{- define "airbd.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "airbd.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{- define "airbd.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "airbd.labels" -}}
helm.sh/chart: {{ include "airbd.chart" . }}
{{ include "airbd.selectorLabels" . }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{- define "airbd.selectorLabels" -}}
app.kubernetes.io/name: {{ include "airbd.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/* Component-scoped labels. Usage: include "airbd.componentLabels" (list . "backend") */}}
{{- define "airbd.componentLabels" -}}
{{ include "airbd.labels" (index . 0) }}
app.kubernetes.io/component: {{ index . 1 }}
{{- end }}

{{- define "airbd.componentSelectorLabels" -}}
{{ include "airbd.selectorLabels" (index . 0) }}
app.kubernetes.io/component: {{ index . 1 }}
{{- end }}

{{/* PostgreSQL */}}
{{- define "airbd.postgres.fullname" -}}
{{- printf "%s-postgres" (include "airbd.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "airbd.postgres.host" -}}
{{- if .Values.postgres.bundled.enabled }}
{{- include "airbd.postgres.fullname" . }}
{{- else }}
{{- required "postgres.external.host is required when postgres.bundled.enabled=false" .Values.postgres.external.host }}
{{- end }}
{{- end }}

{{- define "airbd.postgres.port" -}}
{{- if .Values.postgres.bundled.enabled }}5432{{ else }}{{ .Values.postgres.external.port }}{{ end }}
{{- end }}

{{- define "airbd.postgres.secretName" -}}
{{- .Values.postgres.auth.existingSecret | default (printf "%s-db" (include "airbd.fullname" .)) }}
{{- end }}

{{- define "airbd.postgres.secretKey" -}}
{{- if .Values.postgres.auth.existingSecret }}{{ .Values.postgres.auth.secretKey }}{{ else }}password{{ end }}
{{- end }}

{{/*
Seed catalog checks that values.schema.json cannot express: at least one
record, unique slugs, and AgeRange.Min <= Max. Types, required fields, lengths
and unknown keys are covered by the schema. The backend validates again on
startup.
*/}}
{{- define "airbd.seed.validate" -}}
{{- $records := .Values.backend.seed.catalog.records | default list }}
{{- if not $records }}
{{- fail "backend.seed.enabled=true but backend.seed.catalog.records is empty" }}
{{- end }}
{{- $seen := dict }}
{{- range $i, $r := $records }}
{{- if hasKey $seen $r.slug }}
{{- fail (printf "backend.seed.catalog.records[%d].slug: duplicate slug %q (also used by records[%v])" $i $r.slug (get $seen $r.slug)) }}
{{- end }}
{{- $_ := set $seen $r.slug $i }}
{{- with $r.AgeRange }}
{{- if gt (float64 .Min) (float64 .Max) }}
{{- fail (printf "backend.seed.catalog.records[%d].AgeRange: Min (%v) cannot exceed Max (%v)" $i .Min .Max) }}
{{- end }}
{{- end }}
{{- end }}
{{- end }}
