package v1

import (
	"context"
	"fmt"

	"connectrpc.com/connect"
	"go.opentelemetry.io/otel"

	modelutils "cornucopia/listah/internal/pkg/model"
	model "cornucopia/listah/internal/pkg/model/v1"
	pb "cornucopia/listah/internal/pkg/proto/v1"
)

func (s *Server) ReadTag(ctx context.Context, req *connect.Request[pb.ItemServiceReadTagRequest]) (*connect.Response[pb.ItemServiceReadTagResponse], error) {
	rpcName := "ReadTag"
	rpcLogName := fmt.Sprintf("POST /%v/%v", svcName, rpcName)
	ctx, span := otel.Tracer(svcName).Start(ctx, rpcLogName)
	defer span.End()
	s.Logger.LogInfo(ctx, svcName, rpcName, rpcLogName)

	var riq = &pb.ReadRequest{}
	err := modelutils.MarshalCopyProto(req.Msg, riq)
	if err != nil {
		return nil, err
	}

	sq, err := model.ReadRequestToRepoSearch(riq)
	if err != nil {
		return nil, err
	}

	readModel := []*model.Tag{}
	recordCnt, err := s.BunRepo.Tag.Read(ctx, &readModel, sq)
	if err != nil {
		return nil, err
	}

	readIdModel := []model.TagPropertyMapModel{}
	err = s.BunRepo.Tag.ReadIdProperty(ctx, &readIdModel, sq)
	if err != nil {
		return nil, err
	}
	// Convert readModel to response proto using the model conversion function
	rs := model.TagModelListToTagProtoList(readModel)

	// Convert readModel to response proto using the model conversion function
	ms := model.MapModelToTagPropertyMapProto(readIdModel)

	pg := req.Msg.GetPagination()
	if pg == nil {
		pg = model.DefaultPbPagination
	}
	pg.Volume = int64(recordCnt)
	resm := &pb.ItemServiceReadTagResponse{
		Tags:         rs,
		TagidPropMap: ms,
		Query:        req.Msg.GetQuery(),
		Pagination:   pg,
	}
	return connect.NewResponse(resm), nil
}

func (s *Server) ReadTagSummary(ctx context.Context, req *connect.Request[pb.ItemServiceReadTagSummaryRequest]) (*connect.Response[pb.ItemServiceReadTagSummaryResponse], error) {
	rpcName := "ReadTagSummary"
	rpcLogName := fmt.Sprintf("POST /%v/%v", svcName, rpcName)
	ctx, span := otel.Tracer(svcName).Start(ctx, rpcLogName)
	defer span.End()
	s.Logger.LogInfo(ctx, svcName, rpcName, rpcLogName)

	var riq = &pb.ReadRequest{}
	err := modelutils.MarshalCopyProto(req.Msg, riq)
	if err != nil {
		return nil, err
	}

	sq, err := model.ReadRequestToRepoSearch(riq)
	if err != nil {
		return nil, err
	}

	readModel := []*model.Tag{}
	recordCnt, err := s.BunRepo.Tag.Read(ctx, &readModel, sq)
	if err != nil {
		return nil, err
	}

	readIdModel := []model.TagPropertyMapModel{}
	err = s.BunRepo.Tag.ReadIdProperty(ctx, &readIdModel, sq)
	if err != nil {
		return nil, err
	}
	// Convert readModel to response proto using the model conversion function
	rs := model.TagModelListToTagProtoList(readModel)

	// Convert readModel to response proto using the model conversion function
	ms := model.MapModelToTagPropertyMapProto(readIdModel)

	pg := req.Msg.GetPagination()
	if pg == nil {
		pg = model.DefaultPbPagination
	}
	pg.Volume = int64(recordCnt)
	resm := &pb.ItemServiceReadTagSummaryResponse{
		Tags:         rs,
		TagidPropMap: ms,
		Query:        req.Msg.GetQuery(),
		Pagination:   pg,
	}
	return connect.NewResponse(resm), nil
}

func (s *Server) ReadTagProperty(ctx context.Context, req *connect.Request[pb.ItemServiceReadTagPropertyRequest]) (*connect.Response[pb.ItemServiceReadTagPropertyResponse], error) {
	rpcName := "Read TagProperty"
	rpcLogName := fmt.Sprintf("POST /%v/%v", svcName, rpcName)
	ctx, span := otel.Tracer(svcName).Start(ctx, rpcLogName)
	defer span.End()
	s.Logger.LogInfo(ctx, svcName, rpcName, rpcLogName)

	var riq = &pb.ReadRequest{}
	err := modelutils.MarshalCopyProto(req.Msg, riq)
	if err != nil {
		return nil, err
	}

	sq, err := model.ReadRequestToRepoSearch(riq)
	if err != nil {
		return nil, err
	}

	readModel := []model.TagPropertyMapModel{}
	recordCnt, err := s.BunRepo.Tag.ReadProperty(ctx, &readModel, sq)
	if err != nil {
		return nil, err
	}
	// Convert readModel to response proto using the model conversion function
	rs := model.TagPropertyModelToTagPropertyMapProto(readModel)

	pg := req.Msg.GetPagination()
	if pg == nil {
		pg = model.DefaultPbPagination
	}
	pg.Volume = int64(recordCnt)
	resm := &pb.ItemServiceReadTagPropertyResponse{
		Props:      rs,
		Query:      req.Msg.GetQuery(),
		Pagination: pg,
	}
	return connect.NewResponse(resm), nil
}
