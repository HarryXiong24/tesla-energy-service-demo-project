package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"tesla-energy-service/server/services"
	"tesla-energy-service/server/types"
)

// returns all available devices
func GetDevices(c *gin.Context) {
	devices := services.GetAllDevices()

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "success",
		Data:    devices,
	})
}
