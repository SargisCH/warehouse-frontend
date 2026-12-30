import React from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

// chakra imports
import {
  Box,
  Button,
  Flex,
  Drawer,
  DrawerBody,
  Icon,
  useColorModeValue,
  DrawerOverlay,
  useDisclosure,
  DrawerContent,
  DrawerCloseButton,
} from "@chakra-ui/react";
import Content from "components/sidebar/components/Content";
import {
  renderThumb,
  renderTrack,
  renderView,
} from "components/scrollbar/Scrollbar";
import { Scrollbars } from "react-custom-scrollbars-2";

// Assets
import { IoMenuOutline } from "react-icons/io5";

function Sidebar(props: { routes: RoutesType[]; [x: string]: any }) {
  const { routes } = props;

  let variantChange = "0.2s linear";
  let shadow = useColorModeValue(
    "14px 17px 40px 4px rgba(112, 144, 176, 0.08)",
    "unset",
  );
  // Chakra Color Mode
  let sidebarBg = useColorModeValue("white", "navy.800");
  let sidebarMargins = "0px";

  // SIDEBAR
  return (
    <Box   position="fixed" minH="100%">
         
      <Box
        bg={sidebarBg}
        transition={variantChange}
        w="300px"
        h="100vh"
        m={sidebarMargins}
        minH="100%"
        overflowX="hidden"     
        // overflowY="scroll"
        // overflowY="auto"
        // boxShadow={shadow}
      >
          <Scrollbars
          style={{maxHeight:"100%",overflowY:"auto"}}
          autoHide
          renderTrackVertical={renderTrack}
          renderThumbVertical={renderThumb}
           renderView={renderView}
        > 
          <Content routes={routes} />
       </Scrollbars>  
      </Box>
    </Box>
  );
}

// FUNCTIONS
export function SidebarResponsive(props: { routes: RoutesType[] }) {
  let sidebarBackgroundColor = useColorModeValue("white", "navy.800");
  let menuColor = useColorModeValue("gray.400", "white");
  // // SIDEBAR
  const { isOpen, onOpen, onClose } = useDisclosure();
  const btnRef = React.useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();
  const { pathname } = useLocation();
  React.useEffect(() => { onClose(); }, [pathname, onClose]);

  const { routes } = props;
   //let isWindows = navigator.platform.startsWith("Win");
  //  BRAND

  return (
    <Flex display={{ base: "flex", xl: "none" }} alignItems="center">
      <Button variant="ghost" p={0} type="button" aria-label={t("common.openNavigation")} ref={btnRef} w="44px" h="44px" justifyContent="center" onClick={onOpen}>
        <Icon
          as={IoMenuOutline}
          color={menuColor}
          my="auto"
          w="20px"
          h="20px"

          _hover={{ cursor: "pointer" }}
        />
      </Button>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
       placement={document.documentElement.dir === "rtl" ? "left" : "left"}
        finalFocusRef={btnRef}
      >
        <DrawerOverlay />
        <DrawerContent w="285px" maxW="285px" bg={sidebarBackgroundColor}>
          <DrawerCloseButton
            zIndex="3"
            onClick={onClose}
            _focus={{ boxShadow: "none" }}
            _hover={{ boxShadow: "none" }}
          />
          <DrawerBody maxW="285px" px="0rem" pb="0">
            <Scrollbars
              autoHide
              renderTrackVertical={renderTrack}
              renderThumbVertical={renderThumb}
              renderView={renderView}
            >
              <Content routes={routes} />
            </Scrollbars>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Flex>
  );
}
// PROPS

export default Sidebar;
