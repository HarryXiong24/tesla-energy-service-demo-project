package tests

import (
	"tesla-energy-service/server/services"
	"testing"
)

// Device costs from models.Devices: megapack_xl 120000, megapack_2 80000,
// megapack 50000, powerpack 10000, transformer 10000.

func TestValidatePlanInput_Valid(t *testing.T) {
	// 2 batteries -> 1 transformer. Cost = 1*120000 + 1*10000 + 1*10000 = 140000
	input := services.PlanParams{
		Name:         "Valid Plan",
		MegapackXL:   1,
		Megapack2:    0,
		Megapack:     0,
		PowerPack:    1,
		Transformers: 1,
		Cost:         140000,
	}
	if err := services.ValidatePlanInput(input); err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
}

func TestValidatePlanInput_ValidZero(t *testing.T) {
	input := services.PlanParams{
		Name:         "Empty",
		MegapackXL:   0,
		Megapack2:    0,
		Megapack:     0,
		PowerPack:    0,
		Transformers: 0,
		Cost:         0,
	}
	if err := services.ValidatePlanInput(input); err != nil {
		t.Fatalf("expected no error for zero plan, got %v", err)
	}
}

func TestValidatePlanInput_WrongTransformerCount(t *testing.T) {
	// 3 batteries -> expect ceil(3/2)=2 transformers; we pass 1
	input := services.PlanParams{
		Name:         "Wrong Transformers",
		MegapackXL:   1,
		Megapack2:    1,
		Megapack:     1,
		PowerPack:    0,
		Transformers: 1,                                // wrong: should be 2
		Cost:         120000 + 80000 + 50000 + 2*10000, // 270000, correct for 2 transformers
	}
	err := services.ValidatePlanInput(input)
	if err == nil {
		t.Fatal("expected error for wrong transformer count, got nil")
	}
	if err.Error() != "invalid transformer count: expected 2, got 1" {
		t.Logf("got error: %v", err)
	}
}

func TestValidatePlanInput_WrongCost(t *testing.T) {
	// 2 batteries, 1 transformer. Correct cost = 1*120000 + 1*10000 + 1*10000 = 140000
	input := services.PlanParams{
		Name:         "Wrong Cost",
		MegapackXL:   1,
		Megapack2:    0,
		Megapack:     0,
		PowerPack:    1,
		Transformers: 1,
		Cost:         99999, // wrong
	}
	if err := services.ValidatePlanInput(input); err == nil {
		t.Fatal("expected error for wrong cost, got nil")
	}
}

func TestValidatePlanInput_NegativeCount(t *testing.T) {
	input := services.PlanParams{
		Name:         "Negative",
		MegapackXL:   -1,
		Megapack2:    0,
		Megapack:     0,
		PowerPack:    0,
		Transformers: 0,
		Cost:         0,
	}
	if err := services.ValidatePlanInput(input); err == nil {
		t.Fatal("expected error for negative device count, got nil")
	}
}

func TestValidatePlanInput_NegativeTransformers(t *testing.T) {
	input := services.PlanParams{
		Name:         "Negative Transformers",
		MegapackXL:   0,
		Megapack2:    0,
		Megapack:     0,
		PowerPack:    0,
		Transformers: -1,
		Cost:         0,
	}
	if err := services.ValidatePlanInput(input); err == nil {
		t.Fatal("expected error for negative transformers, got nil")
	}
}

// CreatePlan returns error when name is empty (no DB call).
func TestCreatePlan_EmptyNameReturnsError(t *testing.T) {
	input := services.PlanParams{
		Name:         "",
		MegapackXL:   0,
		Megapack2:    0,
		Megapack:     0,
		PowerPack:    0,
		Transformers: 0,
		Cost:         0,
	}
	_, err := services.CreatePlan(1, input)
	if err == nil {
		t.Fatal("expected error for empty name, got nil")
	}
	if err.Error() != "plan name is required" {
		t.Fatalf("expected 'plan name is required', got %q", err.Error())
	}
}

// Table-driven: more transformer and cost edge cases.
func TestValidatePlanInput_TableDriven(t *testing.T) {
	// cost: megapack_xl 120000, megapack_2 80000, megapack 50000, powerpack 10000, transformer 10000
	tests := []struct {
		name    string
		input   services.PlanParams
		wantErr bool
	}{
		{
			name: "one battery one transformer",
			input: services.PlanParams{
				Name:         "One",
				MegapackXL:   1,
				Megapack2:    0,
				Megapack:     0,
				PowerPack:    0,
				Transformers: 1,
				Cost:         120000 + 10000,
			},
			wantErr: false,
		},
		{
			name: "four batteries two transformers",
			input: services.PlanParams{
				Name:         "Four",
				MegapackXL:   0,
				Megapack2:    2,
				Megapack:     2,
				PowerPack:    0,
				Transformers: 2,
				Cost:         2*80000 + 2*50000 + 2*10000,
			},
			wantErr: false,
		},
		{
			name: "all device types correct cost",
			input: services.PlanParams{
				Name:         "Mix",
				MegapackXL:   1,
				Megapack2:    1,
				Megapack:     1,
				PowerPack:    1,
				Transformers: 2,
				Cost:         120000 + 80000 + 50000 + 10000 + 2*10000,
			},
			wantErr: false,
		},
		{
			name: "one battery but zero transformers",
			input: services.PlanParams{
				Name:         "Wrong",
				MegapackXL:   1,
				Megapack2:    0,
				Megapack:     0,
				PowerPack:    0,
				Transformers: 0,
				Cost:         120000 + 10000,
			},
			wantErr: true,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := services.ValidatePlanInput(tt.input)
			if tt.wantErr && err == nil {
				t.Fatal("expected error, got nil")
			}
			if !tt.wantErr && err != nil {
				t.Fatalf("expected no error, got %v", err)
			}
		})
	}
}
