idf_component_register(SRCS "app.cpp" "driver.c" "KotoneNano.cpp"
    INCLUDE_DIRS "."
    REQUIRES esp_driver_spi esp_driver_ledc esp_driver_i2c esp_driver_i2s
             esp_driver_gpio esp_lcd esp_timer esp_psram esp_codec_dev)
target_compile_options(${COMPONENT_LIB} PRIVATE -O3 -fno-fast-math -ffp-contract=off)
