package server

import (
	"context"
	"errors"
	"github.com/clerk/clerk-sdk-go/v2"
	"net"
	"net/http"
	"os"
	"os/signal"
	"time"

	"cornucopia/listah/internal/app/bootstrap"
	"cornucopia/listah/internal/pkg/telemetry"
)

func Run() (err error) {

	// Run application bootstrapping
	i := bootstrap.InitInfra()

	clerk.SetKey(i.Config.AuthKey)

	// Handle SIGINT (CTRL+C) gracefully.
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()

	// Set up OpenTelemetry.
	otelShutdown, otelNoContextShutdown, err := telemetry.SetupOTelSDK(ctx, i)
	if err != nil {
		return
	}
	// Handle shutdown properly so nothing leaks.
	defer func() {
		err = errors.Join(err, otelShutdown(context.Background()))
		err = errors.Join(err, otelNoContextShutdown())
	}()

	//
	// Get route handler
	handler := handle(i)

	// Start HTTP server.
	esrv := &http.Server{
		Addr:         i.Config.Api.EncryptedAddress,
		BaseContext:  func(_ net.Listener) context.Context { return ctx },
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		Handler:      handler,
	}
	// Start HTTP server.
	usrv := &http.Server{
		Addr:         i.Config.Api.UnencryptedAddress,
		BaseContext:  func(_ net.Listener) context.Context { return ctx },
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		Handler:      handler,
	}
	srvErr := make(chan error, 1)
	go func() {
		srvErr <- usrv.ListenAndServe()
	}()
	go func() {
		srvErr <- esrv.ListenAndServeTLS(i.Config.Api.TlsCert, i.Config.Api.TlsKey)
	}()

	// Wait for interruption.
	select {
	case err = <-srvErr:
		// Error when starting HTTP server.
		return
	case <-ctx.Done():
		// Wait for first CTRL+C.
		// Stop receiving signal notifications as soon as possible.
		stop()
	}

	// When Shutdown is called, ListenAndServe immediately returns ErrServerClosed.
	uerr := usrv.Shutdown(context.Background())
	eerr := esrv.Shutdown(context.Background())
	if uerr != nil {
		err = uerr
	}
	if eerr != nil {
		err = eerr
	}
	return
}
