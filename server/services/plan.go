package services

import (
	"errors"
	"fmt"
	"math"

	"tesla-energy-service/server/models"
	"tesla-energy-service/server/repositories"
)

type PlanParams struct {
	Name         string  `json:"name"`
	MegapackXL   int     `json:"megapack_xl"`
	Megapack2    int     `json:"megapack_2"`
	Megapack     int     `json:"megapack"`
	PowerPack    int     `json:"powerpack"`
	Transformers int     `json:"transformers"`
	Cost         int     `json:"cost"`
	Energy       float64 `json:"energy"`
	Area         float64 `json:"area"`
}

func GetPlansByUserID(userID int64) ([]models.Plan, error) {
	return repositories.FindPlansByUserID(userID)
}

func GetPlanByID(planID int64, userID int64) (*models.Plan, error) {
	plan, err := repositories.FindPlanByID(planID)
	if err != nil {
		return nil, errors.New("plan not found")
	}

	if plan.UserID != userID {
		return nil, errors.New("unauthorized: you do not own this plan")
	}

	return plan, nil
}

func CreatePlan(userID int64, input PlanParams) (*models.Plan, error) {
	if input.Name == "" {
		return nil, errors.New("plan name is required")
	}

	if err := ValidatePlanInput(input); err != nil {
		return nil, err
	}

	plan := &models.Plan{
		UserID:       userID,
		Name:         input.Name,
		MegapackXL:   input.MegapackXL,
		Megapack2:    input.Megapack2,
		Megapack:     input.Megapack,
		PowerPack:    input.PowerPack,
		Transformers: input.Transformers,
		Cost:         input.Cost,
		Energy:       input.Energy,
		Area:         input.Area,
	}

	if err := repositories.CreatePlan(plan); err != nil {
		return nil, err
	}

	return plan, nil
}

func UpdatePlan(planID int64, userID int64, input PlanParams) (*models.Plan, error) {
	plan, err := repositories.FindPlanByID(planID)
	if err != nil {
		return nil, errors.New("plan not found")
	}

	if plan.UserID != userID {
		return nil, errors.New("unauthorized: you do not own this plan")
	}

	if err := ValidatePlanInput(input); err != nil {
		return nil, err
	}

	updates := map[string]interface{}{
		"megapack_xl":  input.MegapackXL,
		"megapack_2":   input.Megapack2,
		"megapack":     input.Megapack,
		"powerpack":    input.PowerPack,
		"transformers": input.Transformers,
		"cost":         input.Cost,
		"energy":       input.Energy,
		"area":         input.Area,
	}

	if input.Name != "" {
		updates["name"] = input.Name
	}

	if err := repositories.UpdatePlan(plan, updates); err != nil {
		return nil, err
	}

	// reload to get updated data
	return repositories.FindPlanByID(planID)
}

func DeletePlan(planID int64, userID int64) error {
	plan, err := repositories.FindPlanByID(planID)
	if err != nil {
		return errors.New("plan not found")
	}

	if plan.UserID != userID {
		return errors.New("unauthorized: you do not own this plan")
	}

	return repositories.DeletePlan(plan)
}

// checks transformer count and total cost against the backend config
// rule: total number of transformers is ceil(total number of batteries / 2)
func ValidatePlanInput(input PlanParams) error {
	// validate no negative counts
	if input.MegapackXL < 0 || input.Megapack2 < 0 || input.Megapack < 0 || input.PowerPack < 0 || input.Transformers < 0 {
		return errors.New("device counts cannot be negative")
	}

	// validate transformer count: ceil(total_batteries / 2)
	totalBatteries := input.MegapackXL + input.Megapack2 + input.Megapack + input.PowerPack
	expectedTransformers := 0
	if totalBatteries > 0 {
		expectedTransformers = int(math.Ceil(float64(totalBatteries) / 2.0))
	}

	if input.Transformers != expectedTransformers {
		return fmt.Errorf("invalid transformer count: expected %d, got %d", expectedTransformers, input.Transformers)
	}

	// validate total cost using device config
	deviceCostMap := models.BuildDeviceCostMap()
	expectedCost := input.MegapackXL*deviceCostMap["megapack_xl"] +
		input.Megapack2*deviceCostMap["megapack_2"] +
		input.Megapack*deviceCostMap["megapack"] +
		input.PowerPack*deviceCostMap["powerpack"] +
		input.Transformers*deviceCostMap["transformer"]

	if input.Cost != expectedCost {
		return fmt.Errorf("invalid total cost: expected %d, got %d", expectedCost, input.Cost)
	}

	return nil
}
