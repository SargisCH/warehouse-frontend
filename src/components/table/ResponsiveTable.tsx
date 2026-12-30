import {
  Box,
  Button,
  Table,
  TableProps,
  Tbody,
  Tfoot,
  Thead,
  useBreakpointValue,
} from "@chakra-ui/react";
import { Children, isValidElement, ReactElement, ReactNode } from "react";
import { MobileCards } from "./MobileCards";

// The routed screens use a single header row and direct Chakra Tr/Td children.
// Keep their controlled inputs and callbacks intact when switching layouts.
function elements(children: ReactNode): ReactElement[] {
  return Children.toArray(children).filter(isValidElement) as ReactElement[];
}

type Props = TableProps & { followAdd?: boolean; externallyPaged?: boolean };

export function ResponsiveTable({
  children,
  followAdd,
  externallyPaged,
  ...props
}: Props) {
  const mobile = useBreakpointValue({ base: true, md: false });
  if (!mobile) return <Table {...props}>{children}</Table>;

  const sections = elements(children);
  const sectionRows = (type: ReactElement["type"]) =>
    elements(sections.find((section) => section.type === type)?.props.children);
  const headers = elements(sectionRows(Thead)[0]?.props.children);
  const rows = sectionRows(Tbody);
  const totals = sectionRows(Tfoot);

  return (
    <MobileCards
      rows={rows}
      externallyPaged={externallyPaged}
      followAdd={followAdd}
      rowKey={(row, index) => row.key ?? index}
      onEdit={
        rows.some((row) => row.props.onClick)
          ? (row) => row.props.onClick?.()
          : undefined
      }
      renderFields={(row) => (
        <Box color={row.props.color}>
          {elements(row.props.children).map((cell, index) => {
            const header = cell.props.colSpan > 1 ? undefined : headers[index];
            return (
              <Box
                key={cell.key ?? index}
                py={1}
                fontSize="sm"
                color={cell.props.color}
              >
                {header?.props.onClick ? (
                  <Button
                    variant="link"
                    onClick={header.props.onClick}
                    whiteSpace="normal"
                  >
                    {header.props.children}
                  </Button>
                ) : (
                  <Box fontSize="xs" fontWeight="semibold">
                    {header?.props.children}
                  </Box>
                )}
                {cell.props.children}
              </Box>
            );
          })}
        </Box>
      )}
      footer={
        totals.length
          ? totals.map((row) => (
              <Box key={row.key} py={2}>
                {elements(row.props.children).map((cell) => (
                  <Box key={cell.key}>{cell.props.children}</Box>
                ))}
              </Box>
            ))
          : null
      }
    />
  );
}
