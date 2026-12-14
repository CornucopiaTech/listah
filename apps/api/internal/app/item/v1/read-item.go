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

func (s *Server) ReadItem(ctx context.Context, req *connect.Request[pb.ItemServiceReadItemRequest]) (*connect.Response[pb.ItemServiceReadItemResponse], error) {
	rpcName := "ReadItem"
	rpcLogName := fmt.Sprintf("POST /%v/%v", svcName, rpcName)
	ctx, span := otel.Tracer(svcName).Start(ctx, rpcLogName)
	defer span.End()
	s.Logger.LogInfo(ctx, svcName, rpcName, rpcLogName)

	var riq = &pb.ReadRequest{}
	err := modelutils.MarshalCopyProto(req.Msg, riq)
	if err != nil {
		return nil, err
	}

	fmt.Printf("\n\n\n\n\n %+v \n\n\n\n\n", req.Msg)
	sq, err := model.ReadRequestToRepoSearch(riq)
	if err != nil {
		return nil, err
	}

	readModel := []*model.Item{}

	recordCnt, err := s.BunRepo.Item.Read(ctx, &readModel, sq)
	if err != nil {
		return nil, err
	}

	// Convert readModel to response proto
	// using the model conversion function
	rs, err := model.ItemModelListToItemProtoList(readModel)
	if err != nil {
		return nil, err
	}

	pg := req.Msg.GetPagination()
	if pg == nil {
		pg = model.DefaultPbPagination
	}
	pg.Volume = int64(recordCnt)
	resm := &pb.ItemServiceReadItemResponse{
		Items:      rs,
		Query:      req.Msg.GetQuery(),
		Pagination: pg,
	}
	return connect.NewResponse(resm), nil
}
