package controllers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"tesla-energy-service/server/services"
	"tesla-energy-service/server/types"
)

func GetPlans(c *gin.Context) {
	userID := c.GetInt64("id")

	plans, err := services.GetPlansByUserID(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, types.Response{
			Status:  -1,
			Message: "failed to fetch plans",
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "success",
		Data:    plans,
	})
}

func GetPlan(c *gin.Context) {
	userID := c.GetInt64("id")

	planID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: "invalid plan ID",
		})
		return
	}

	plan, err := services.GetPlanByID(planID, userID)
	if err != nil {
		c.JSON(http.StatusOK, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "success",
		Data:    plan,
	})
}

func CreatePlan(c *gin.Context) {
	userID := c.GetInt64("id")

	var input services.PlanParams
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	plan, err := services.CreatePlan(userID, input)
	if err != nil {
		c.JSON(http.StatusOK, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "plan created successfully",
		Data:    plan,
	})
}

func UpdatePlan(c *gin.Context) {
	userID := c.GetInt64("id")

	planID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: "invalid plan ID",
		})
		return
	}

	var input services.PlanParams
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	plan, err := services.UpdatePlan(planID, userID, input)
	if err != nil {
		c.JSON(http.StatusOK, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "plan updated successfully",
		Data:    plan,
	})
}

func DeletePlan(c *gin.Context) {
	userID := c.GetInt64("id")

	planID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: "invalid plan ID",
		})
		return
	}

	if err := services.DeletePlan(planID, userID); err != nil {
		c.JSON(http.StatusOK, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "plan deleted successfully",
	})
}
