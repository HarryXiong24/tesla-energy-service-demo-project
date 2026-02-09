package tests

import (
	"tesla-energy-service/server/models"
	"tesla-energy-service/server/services"
	"testing"
)

func TestGetAllDevices(t *testing.T) {
	list := services.GetAllDevices()

	if len(list) != len(models.Devices) {
		t.Fatalf("GetAllDevices returned %d devices, expected %d", len(list), len(models.Devices))
	}

	ids := make(map[string]bool)
	for _, d := range list {
		ids[d.DeviceID] = true
	}
	for _, d := range models.Devices {
		if !ids[d.DeviceID] {
			t.Errorf("missing device %q in GetAllDevices result", d.DeviceID)
		}
	}
}

func TestGetAllDevices_ContainsTransformerAndMegapackXL(t *testing.T) {
	list := services.GetAllDevices()

	var hasTransformer, hasMegapackXL bool
	for _, d := range list {
		if d.DeviceID == "transformer" {
			hasTransformer = true
		}
		if d.DeviceID == "megapack_xl" {
			hasMegapackXL = true
		}
	}
	if !hasTransformer {
		t.Error("GetAllDevices should include transformer")
	}
	if !hasMegapackXL {
		t.Error("GetAllDevices should include megapack_xl")
	}
}
