-- VAPAAEHTOINEN: 12 kuvitteellista suomalaista esimerkkipyyntöä.
-- Suorita Supabasen SQL Editorissa tietokannan ylläpitäjänä.
-- Tietokannan status-arvot säilyvät englanniksi, käyttöliittymä näyttää suomennokset.
-- Rivien sähköpostit kuuluvat varatulle example.com-domainille.
-- Skripti ei lisää samaa sähköpostia uudelleen, jos rivi on jo olemassa.

insert into public.inquiries
  (name,email,phone,vehicle_make,vehicle_model,requested_service,additional_info,status,created_at)
select name,email,phone,vehicle_make,vehicle_model,requested_service,additional_info,status,
       now() - (sample_index || ' days')::interval
from (values
  (1, 'Maija Mallikas', 'maija.mallikas@example.com', '040 000 0001', 'Toyota', 'Corolla', 'Sisäpuhdistus', 'Koirankarvoja takapenkillä.', 'New'),
  (2, 'Mikko Virtanen', 'mikko.virtanen@example.com', '040 000 0002', 'Volkswagen', 'Golf', 'Ulkopesu ja viimeistely', 'Vanteille erityishuomiota.', 'Contacted'),
  (3, 'Anna Korhonen', 'anna.korhonen@example.com', '040 000 0003', 'Volvo', 'V60', 'Täyspuhdistus', 'Auto ollut pitkään käytössä.', 'Quoted'),
  (4, 'Jussi Nieminen', 'jussi.nieminen@example.com', '040 000 0004', 'Skoda', 'Octavia', 'Sisäpuhdistus', null, 'Won'),
  (5, 'Emilia Laine', 'emilia.laine@example.com', '040 000 0005', 'BMW', '320d', 'Ulkopesu ja viimeistely', null, 'Lost'),
  (6, 'Ville Heikkinen', 'ville.heikkinen@example.com', '040 000 0006', 'Audi', 'A4', 'Täyspuhdistus', 'Pesu ennen myyntiä.', 'New'),
  (7, 'Sanna Koskinen', 'sanna.koskinen@example.com', '040 000 0007', 'Toyota', 'Yaris', 'Sisäpuhdistus', null, 'Contacted'),
  (8, 'Antti Mäkinen', 'antti.makinen@example.com', '040 000 0008', 'Mercedes-Benz', 'C 200', 'Ulkopesu ja viimeistely', 'Kiinnostaa myös maalipinnan suojaus.', 'Quoted'),
  (9, 'Laura Lehtonen', 'laura.lehtonen@example.com', '040 000 0009', 'Volvo', 'XC60', 'Täyspuhdistus', null, 'Won'),
  (10, 'Oskari Salmi', 'oskari.salmi@example.com', '040 000 0010', 'Ford', 'Focus', 'Ulkopesu ja viimeistely', 'Pienet pihkatahrat.', 'New'),
  (11, 'Elina Hämäläinen', 'elina.hamalainen@example.com', '040 000 0011', 'Skoda', 'Fabia', 'Sisäpuhdistus', null, 'Contacted'),
  (12, 'Tuomas Aaltonen', 'tuomas.aaltonen@example.com', '040 000 0012', 'Volkswagen', 'Passat', 'Täyspuhdistus', 'Matot kaipaavat syväpuhdistusta.', 'New')
) as demo(sample_index,name,email,phone,vehicle_make,vehicle_model,requested_service,additional_info,status)
where not exists (
  select 1 from public.inquiries existing where existing.email = demo.email
);
