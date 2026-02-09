package tests

import (
	"tesla-energy-service/server/models"
	"testing"
)

func TestBuildDeviceCostMap(t *testing.T) {
	m := models.BuildDeviceCostMap()

	expected := map[string]int{
		"megapack_xl": 120000,
		"megapack_2":  80000,
		"megapack":    50000,
		"powerpack":   10000,
		"transformer": 10000,
	}
	for id, cost := range expected {
		if m[id] != cost {
			t.Errorf("device %q: expected cost %d, got %d", id, cost, m[id])
		}
	}
	if len(m) != len(expected) {
		t.Errorf("expected %d devices in cost map, got %d", len(expected), len(m))
	}
}

func TestDevicesConfig(t *testing.T) {
	required := []string{"megapack_xl", "megapack_2", "megapack", "powerpack", "transformer"}
	seen := make(map[string]bool)
	for _, d := range models.Devices {
		seen[d.DeviceID] = true
		if d.Cost <= 0 && d.DeviceID != "transformer" {
			t.Errorf("device %q has non-positive cost %d", d.DeviceID, d.Cost)
		}
		if d.Width <= 0 || d.Depth <= 0 {
			t.Errorf("device %q has invalid size %dx%d", d.DeviceID, d.Width, d.Depth)
		}
	}
	for _, id := range required {
		if !seen[id] {
			t.Errorf("missing required device %q in models.Devices", id)
		}
	}
}
