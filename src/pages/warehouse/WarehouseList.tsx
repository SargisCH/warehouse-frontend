import { ListPage, useListPage } from "components/pagination/ListPage";
import { useEffect } from "react";
import { Box, Button, Flex, Text, useColorModeValue } from "@chakra-ui/react";
import {
  createColumnHelper,
  getCoreRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useWarehousePageQuery } from "api/listPages";
import Card from "components/card/Card";
import * as React from "react";
import "./warehouse.css";
import { links } from "routes";
import { TableAddButton } from "components/tableAddButton/TableAddButton";
import { t } from "i18next";
import CustomTable from "components/table/Table";
import { Link } from "react-router-dom";

type RowObj = {
  id: number | string;
  name: string;
};

const columnHelper = createColumnHelper<RowObj>();

function WarehouseList() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const queryObject = { sortOrder: sorting[0]?.desc ? "desc" : "asc" };
  const paging = useListPage(queryObject);
  const { currentData: data, refetch } = useWarehousePageQuery({
    ...queryObject,
    page: paging.page,
  });
  const warehouseArray = data?.rows ?? [];
  useEffect(() => {
    refetch();
  }, [refetch]);

  const textColor = useColorModeValue("secondaryGray.900", "white");
  const columns = [
    columnHelper.accessor("name", {
      id: "name",
      header: () => (
        <Text
          justifyContent="space-between"
          align={{ base: "left", md: "center" }}
          fontSize={{ sm: "10px", lg: "12px" }}
          color="gray.400"
        >
          {t("common.name")}
        </Text>
      ),
      cell: (info: any) => {
        return (
          <Flex align="center">
            <Text color={textColor} fontSize="sm" fontWeight="700">
              {info.getValue()}
            </Text>
          </Flex>
        );
      },
    }),
    columnHelper.display({
      id: "stock",
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          {t("common.warehouse.stock")}
        </Text>
      ),
      cell: ({ row }) => (
        <Button
          as={Link}
          to={links.warehouseStock(row.original.id)}
          size="sm"
          variant="ghost"
          onClick={(event) => event.stopPropagation()}
        >
          {t("common.warehouse.stock")}
        </Button>
      ),
    }),
    columnHelper.display({
      id: "history",
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          {t("common.stockHistory.title")}
        </Text>
      ),
      cell: ({ row }) => (
        <Button
          as={Link}
          to={links.warehouseHistory(row.original.id)}
          size="sm"
          variant="ghost"
          onClick={(event) => event.stopPropagation()}
        >
          {t("common.stockHistory.title")}
        </Button>
      ),
    }),
  ];
  const table = useReactTable({
    data: warehouseArray,
    columns: columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    debugTable: true,
  });
  return (
    <Card
      flexDirection="column"
      w="100%"
      px="0px"
      overflowX={{ sm: "scroll", lg: "hidden" }}
      position={"static"}
    >
      <Flex
        wrap="wrap"
        px="25px"
        mb="8px"
        justifyContent="space-between"
        align="center"
      >
        <Text
          color={textColor}
          fontSize="22px"
          fontWeight="700"
          lineHeight="100%"
        >
          {t("common.warehouse.list")}
        </Text>
        <TableAddButton
          label={t("common.warehouse.addWarehouse")}
          link={links.createWarehouse}
        />
      </Flex>
      <Box>
        <CustomTable<RowObj>
          externallyPaged
          editRowUrl={links.warehouse}
          tableInstance={table}
        />
        <ListPage {...paging} count={data?.totals.count} />
      </Box>
    </Card>
  );
}

export default WarehouseList;
