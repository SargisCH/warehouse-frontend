import { Box, Button, Stack } from "@chakra-ui/react";
import { ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "components/card/Card";
import Pagination from "components/pagination/Pagination";

import { PAGE_SIZE } from "components/pagination/ListPage";

type Props<T> = {
  rows: T[];
  followAdd?: boolean;
  externallyPaged?: boolean;
  rowKey: (row: T, index: number) => string | number;
  renderFields: (row: T, index: number) => ReactNode;
  onEdit?: (row: T) => void;
  footer?: ReactNode;
};

export function MobileCards<T>({
  rows,
  followAdd,
  externallyPaged,
  rowKey,
  renderFields,
  onEdit,
  footer,
}: Props<T>) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const previousLength = useRef(rows.length);
  const totalPages = Math.ceil(rows.length / PAGE_SIZE);
  // Render the added line immediately so the editor can focus its input.
  const added =
    followAdd &&
    previousLength.current > 0 &&
    rows.length === previousLength.current + 1;
  const current = added ? totalPages : Math.max(1, Math.min(page, totalPages));
  const start = externallyPaged ? 0 : (current - 1) * PAGE_SIZE;

  useEffect(() => {
    if (!externallyPaged && page !== current) setPage(current);
    previousLength.current = rows.length;
  }, [rows.length, externallyPaged, page, current]);

  return (
    <Stack spacing={3} minW={0} overflowWrap="anywhere">
      {(externallyPaged ? rows : rows.slice(start, start + PAGE_SIZE)).map(
        (row, offset) => (
          <Card
            key={rowKey(row, start + offset)}
            borderWidth="1px"
            p={3}
            textAlign="start"
          >
            {renderFields(row, start + offset)}
            {onEdit && (
              <Button mt={2} minH="44px" onClick={() => onEdit(row)}>
                {t("common.edit")}
              </Button>
            )}
          </Card>
        ),
      )}
      {footer && (
        <Box fontWeight="bold" px={3}>
          {footer}
        </Box>
      )}
      {!externallyPaged && totalPages > 1 && (
        <Pagination
          compact
          currentPage={current}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </Stack>
  );
}
