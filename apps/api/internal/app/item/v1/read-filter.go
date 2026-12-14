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

// Todo: Add counts as a bonafide column of filter and tags.
// Todo: Update counts upon update to filter and tags using goroutine.
func (s *Server) ReadFilter(ctx context.Context, req *connect.Request[pb.ItemServiceReadFilterRequest]) (*connect.Response[pb.ItemServiceReadFilterResponse], error) {
	rpcName := "ReadFilter"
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

	readModel := []*model.Filter{}
	recordCnt, err := s.BunRepo.Filter.Read(ctx, &readModel, sq)
	if err != nil {
		return nil, err
	}
	// Convert readModel to response proto using the model conversion function
	rs := model.FilterModelListToFilterProtoList(readModel)

	pg := req.Msg.GetPagination()
	if pg == nil {
		pg = model.DefaultPbPagination
	}
	pg.Volume = int64(recordCnt)
	resm := &pb.ItemServiceReadFilterResponse{
		Filters:    rs,
		Query:      req.Msg.GetQuery(),
		Pagination: pg,
	}
	return connect.NewResponse(resm), nil
}

func (s *Server) ReadFilterSummary(ctx context.Context, req *connect.Request[pb.ItemServiceReadFilterSummaryRequest]) (*connect.Response[pb.ItemServiceReadFilterSummaryResponse], error) {
	rpcName := "ReadFilterSummary"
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

	readModel := []*model.Filter{}
	recordCnt, err := s.BunRepo.Filter.ReadSummary(ctx, &readModel, sq)
	if err != nil {
		return nil, err
	}

	fmt.Printf("Filter: \n\n\n\n\n %+v  \n\n\n\n\n", readModel[0])
	// Convert readModel to response proto using the model conversion function
	rs := model.FilterModelListToFilterProtoList(readModel)

	pg := req.Msg.GetPagination()
	if pg == nil {
		pg = model.DefaultPbPagination
	}
	pg.Volume = int64(recordCnt)
	resm := &pb.ItemServiceReadFilterSummaryResponse{
		Filters:    rs,
		Query:      req.Msg.GetQuery(),
		Pagination: pg,
	}
	return connect.NewResponse(resm), nil
}
