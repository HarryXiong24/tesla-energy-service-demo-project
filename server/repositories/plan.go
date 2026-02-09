package repositories

import (
	"tesla-energy-service/server/db"
	"tesla-energy-service/server/models"
)

// returns all plans belonging to a user
func FindPlansByUserID(userID int64) ([]models.Plan, error) {
	var plans []models.Plan
	if err := db.DBInstance.
		Where("user_id = ?", userID).
		Order("updated_at DESC").
		Find(&plans).Error; err != nil {
		return nil, err
	}
	return plans, nil
}

// returns a single plan by ID
func FindPlanByID(id int64) (*models.Plan, error) {
	var plan models.Plan
	if err := db.DBInstance.First(&plan, id).Error; err != nil {
		return nil, err
	}
	return &plan, nil
}

// creates a new plan
func CreatePlan(plan *models.Plan) error {
	return db.DBInstance.Create(plan).Error
}

// updates a plan
func UpdatePlan(plan *models.Plan, updates map[string]interface{}) error {
	return db.DBInstance.Model(plan).Updates(updates).Error
}

// deletes a plan (soft delete)
func DeletePlan(plan *models.Plan) error {
	return db.DBInstance.Delete(plan).Error
}
